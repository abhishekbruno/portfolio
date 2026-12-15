import React from 'react';
import { motion } from 'framer-motion';
import InstrumentMount from './InstrumentMount';
import { OPERATIONS_COMPARTMENTS, getToolById } from './arsenalTools';

/**
 * OperationsVault — Block 06 / Bay 05: Three deeply recessed wall compartments
 * across 12 columns (Data Systems, Deployment, Workflow Utilities) + lower metadata ledger.
 */
export default function OperationsVault({
  reducedMotion = false,
  selectedId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  return (
    <motion.section
      id="arsenal-bay-operations"
      initial={reducedMotion ? false : { opacity: 0.25, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="ae-bay ae-bay-operations"
      aria-labelledby="ae-ops-heading"
    >
      <div className="ae-bay-header">
        <div>
          <span className="ae-bay-kicker">BAY 05 // RECESSED WALL COMPARTMENTS</span>
          <h3 id="ae-ops-heading" className="ae-bay-title">
            THE OPERATIONS VAULT
          </h3>
        </div>
        <span className="ae-bay-subtitle">DATA // CONTAINERS // DEPLOYMENT // UTILITIES</span>
      </div>

      <div className="ae-grid-12 ae-ops-compartments">
        {OPERATIONS_COMPARTMENTS.map((compartment) => {
          const items = compartment.toolIds.map(getToolById).filter(Boolean);
          return (
            <div
              key={compartment.id}
              className={`col-span-12 md:col-span-6 ${compartment.columnClass}`}
            >
              <div className={`ae-vault-compartment ${compartment.materialClass}`}>
                <div className="ae-vault-recess-shadow" aria-hidden="true" />
                <div className="ae-vault-header">
                  <span className="ae-vault-index">{compartment.index}</span>
                  <h4 className="ae-vault-title">{compartment.title}</h4>
                </div>

                <div className="ae-vault-plates">
                  {items.map((tool) => (
                    <InstrumentMount
                      key={tool.id}
                      tool={tool}
                      mountStyle="vault-compartment"
                      selected={selectedId === tool.id}
                      connected={connectedIds.has(tool.id)}
                      hideThreadPin
                      onSelect={onSelectItem}
                      onHover={onHoverId}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lower Engraved Operations Purpose Panel (06.4) */}
      <div className="ae-ops-ledger">
        <span className="ae-ops-ledger-code">OPERATIONAL LAYER // INFRASTRUCTURE SCOPE</span>
        <p className="ae-ops-ledger-copy">
          Data persistence stores, container isolation runtimes, CI/CD release runners, and shell
          inspection utilities forming the operational backbone beneath every application surface.
          Clicking any compartment instrument opens its verified role and scope in the dossier.
        </p>
      </div>
    </motion.section>
  );
}
