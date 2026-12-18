/**
 * Molecular Coordinate Parsers (PDB, SDF/MOL, MOL2) & Kabsch Rigid-Body Alignment.
 * Operates strictly on supplied 3D atomic coordinates; never invents RMSD metrics
 * for illustrative geometry.
 */

export function parsePDB(text) {
  const atoms = [];
  const bonds = [];
  const serialToIdx = new Map();
  const lines = String(text || '').split(/\r?\n/);

  for (const line of lines) {
    const rec = line.slice(0, 6).trim();
    if ((rec === 'ATOM' || rec === 'HETATM') && line.length >= 54) {
      const serial = Number.parseInt(line.slice(6, 11).trim(), 10);
      const x = Number.parseFloat(line.slice(30, 38).trim());
      const y = Number.parseFloat(line.slice(38, 46).trim());
      const z = Number.parseFloat(line.slice(46, 54).trim());
      const element = (line.slice(76, 78).trim() || line.slice(12, 16).trim().slice(0, 1) || 'C');
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        serialToIdx.set(serial, atoms.length);
        atoms.push({ element, pos: [x, y, z] });
      }
    } else if (rec === 'CONECT' && line.length >= 16) {
      const src = Number.parseInt(line.slice(6, 11).trim(), 10);
      if (!serialToIdx.has(src)) continue;
      const sIdx = serialToIdx.get(src);
      for (const off of [11, 16, 21, 26]) {
        const seg = line.slice(off, off + 5).trim();
        if (/^\d+$/.test(seg)) {
          const dst = Number.parseInt(seg, 10);
          if (serialToIdx.has(dst) && sIdx < serialToIdx.get(dst)) {
            bonds.push([sIdx, serialToIdx.get(dst), 1]);
          }
        }
      }
    }
  }
  return { source: 'pdb_file', atoms, bonds };
}

export function parseSDF(text) {
  const lines = String(text || '').split(/\r?\n/);
  if (lines.length < 4) return { source: 'sdf_file', atoms: [], bonds: [] };
  const nAtoms = Number.parseInt(lines[3].slice(0, 3).trim(), 10) || 0;
  const nBonds = Number.parseInt(lines[3].slice(3, 6).trim(), 10) || 0;
  const atoms = [];
  const bonds = [];

  for (let i = 4; i < 4 + nAtoms && i < lines.length; i += 1) {
    const parts = lines[i].trim().split(/\s+/);
    if (parts.length >= 4) {
      atoms.push({
        element: parts[3],
        pos: [Number.parseFloat(parts[0]), Number.parseFloat(parts[1]), Number.parseFloat(parts[2])],
      });
    }
  }
  for (let j = 4 + nAtoms; j < 4 + nAtoms + nBonds && j < lines.length; j += 1) {
    const ln = lines[j];
    const a = Number.parseInt(ln.slice(0, 3).trim(), 10) - 1;
    const b = Number.parseInt(ln.slice(3, 6).trim(), 10) - 1;
    const order = Number.parseInt(ln.slice(6, 9).trim(), 10) || 1;
    if (a >= 0 && b >= 0) bonds.push([a, b, order >= 2 ? 2 : 1]);
  }
  return { source: 'sdf_file', atoms, bonds };
}

export function parseMOL2(text) {
  const lines = String(text || '').split(/\r?\n/);
  let section = '';
  const atoms = [];
  const bonds = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('@<TRIPOS>')) {
      section = line.slice(9).toUpperCase();
      continue;
    }
    if (section === 'ATOM') {
      const p = line.split(/\s+/);
      if (p.length >= 6) {
        atoms.push({
          element: p[5].split('.')[0],
          pos: [Number.parseFloat(p[2]), Number.parseFloat(p[3]), Number.parseFloat(p[4])],
        });
      }
    } else if (section === 'BOND') {
      const p = line.split(/\s+/);
      if (p.length >= 4) {
        const order = p[3] === '2' || p[3] === 'ar' || p[3] === 'am' ? 2 : 1;
        bonds.push([Number.parseInt(p[1], 10) - 1, Number.parseInt(p[2], 10) - 1, order]);
      }
    }
  }
  return { source: 'mol2_file', atoms, bonds };
}

/**
 * Compute optimal 3x3 rotation & translation aligning `mobilePts` onto `targetPts`
 * via iterative quaternion Horn / Davenport Kabsch solver (zero external dependencies).
 */
export function computeRigidKabsch(mobilePts, targetPts) {
  const n = Math.min(mobilePts.length, targetPts.length);
  if (n < 3) {
    return { rmsd: null, aligned: mobilePts };
  }

  const cM = [0, 0, 0];
  const cT = [0, 0, 0];
  for (let i = 0; i < n; i += 1) {
    cM[0] += mobilePts[i][0];
    cM[1] += mobilePts[i][1];
    cM[2] += mobilePts[i][2];
    cT[0] += targetPts[i][0];
    cT[1] += targetPts[i][1];
    cT[2] += targetPts[i][2];
  }
  cM[0] /= n;
  cM[1] /= n;
  cM[2] /= n;
  cT[0] /= n;
  cT[1] /= n;
  cT[2] /= n;

  // Cross-covariance H = sum p_i * q_i^T -> Davenport K-matrix for exact optimal quaternion
  let sxx = 0, sxy = 0, sxz = 0;
  let syx = 0, syy = 0, syz = 0;
  let szx = 0, szy = 0, szz = 0;

  for (let i = 0; i < n; i += 1) {
    const px = mobilePts[i][0] - cM[0];
    const py = mobilePts[i][1] - cM[1];
    const pz = mobilePts[i][2] - cM[2];
    const qx = targetPts[i][0] - cT[0];
    const qy = targetPts[i][1] - cT[1];
    const qz = targetPts[i][2] - cT[2];
    sxx += px * qx; sxy += px * qy; sxz += px * qz;
    syx += py * qx; syy += py * qy; syz += py * qz;
    szx += pz * qx; szy += pz * qy; szz += pz * qz;
  }

  // Symmetric 4x4 Key Matrix (Horn 1987)
  const K = [
    [sxx + syy + szz, syz - szy, szx - sxz, sxy - syx],
    [syz - szy, sxx - syy - szz, sxy + syx, szx + sxz],
    [szx - sxz, sxy + syx, -sxx + syy - szz, syz + szy],
    [sxy - syx, szx + sxz, syz + szy, -sxx - syy + szz],
  ];

  // Jacobi eigenvectors of 4x4 symmetric matrix
  const V = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];

  for (let iter = 0; iter < 24; iter += 1) {
    let p = 0;
    let q = 1;
    let maxVal = Math.abs(K[0][1]);
    for (let r = 0; r < 4; r += 1) {
      for (let c = r + 1; c < 4; c += 1) {
        if (Math.abs(K[r][c]) > maxVal) {
          maxVal = Math.abs(K[r][c]);
          p = r;
          q = c;
        }
      }
    }
    if (maxVal < 1e-10) break;
    const tau = (K[q][q] - K[p][p]) / (2 * K[p][q]);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    const app = K[p][p];
    const aqq = K[q][q];
    const apq = K[p][q];
    K[p][p] = app - t * apq;
    K[q][q] = aqq + t * apq;
    K[p][q] = 0;
    K[q][p] = 0;

    for (let k = 0; k < 4; k += 1) {
      if (k === p || k === q) continue;
      const akp = K[k][p];
      const akq = K[k][q];
      K[k][p] = c * akp - s * akq;
      K[p][k] = K[k][p];
      K[k][q] = s * akp + c * akq;
      K[q][k] = K[k][q];
    }
    for (let k = 0; k < 4; k += 1) {
      const vkp = V[k][p];
      const vkq = V[k][q];
      V[k][p] = c * vkp - s * vkq;
      V[k][q] = s * vkp + c * vkq;
    }
  }

  let bestCol = 0;
  for (let c = 1; c < 4; c += 1) {
    if (K[c][c] > K[bestCol][bestCol]) bestCol = c;
  }
  const qw = V[0][bestCol];
  const qx = V[1][bestCol];
  const qy = V[2][bestCol];
  const qz = V[3][bestCol];

  // Convert optimal unit quaternion (w, x, y, z) to 3x3 matrix
  const R = [
    [1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qw * qz), 2 * (qx * qz + qw * qy)],
    [2 * (qx * qy + qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qw * qx)],
    [2 * (qx * qz - qw * qy), 2 * (qy * qz + qw * qx), 1 - 2 * (qx * qx + qy * qy)],
  ];

  let sqSum = 0;
  const aligned = new Array(n);
  for (let i = 0; i < n; i += 1) {
    const px = mobilePts[i][0] - cM[0];
    const py = mobilePts[i][1] - cM[1];
    const pz = mobilePts[i][2] - cM[2];
    const ax = R[0][0] * px + R[0][1] * py + R[0][2] * pz + cT[0];
    const ay = R[1][0] * px + R[1][1] * py + R[1][2] * pz + cT[1];
    const az = R[2][0] * px + R[2][1] * py + R[2][2] * pz + cT[2];
    aligned[i] = [ax, ay, az];
    const dx = ax - targetPts[i][0];
    const dy = ay - targetPts[i][1];
    const dz = az - targetPts[i][2];
    sqSum += dx * dx + dy * dy + dz * dz;
  }

  return {
    rmsd: Math.sqrt(sqSum / n),
    aligned,
    quaternion: [qx, qy, qz, qw],
  };
}
