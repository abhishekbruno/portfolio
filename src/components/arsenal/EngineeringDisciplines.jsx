import React from 'react';
import { motion } from 'framer-motion';
import SkillPlaque from './SkillPlaque';
import { ARSENAL_SKILLS } from './arsenalSkills';

/**
 * EngineeringDisciplines — Block 07 / Bay 06: 2-Column x 5-Row Qualification Gallery.
 * Left Cols 1-6, Right Cols 7-12. Ten substantial engraved black-steel plaques backed
 * strictly by real portfolio evidence.
 */
export default function EngineeringDisciplines({
  reducedMotion = false,
  selectedId = null,
  connectedIds = new Set(),
  onSelectItem,
  onHoverId,
}) {
  return (
    <motion.section
      id="arsenal-bay-disciplines"
      initial={reducedMotion ? false : { opacity: 0.25, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.06 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="ae-bay ae-bay-disciplines"
      aria-labelledby="ae-disciplines-heading"
    >
      <div className="ae-bay-header">
        <div>
          <span className="ae-bay-kicker">BAY 06 // QUALIFICATION GALLERY</span>
          <h3 id="ae-disciplines-heading" className="ae-bay-title">
            ENGINEERING DISCIPLINES
          </h3>
        </div>
        <span className="ae-bay-subtitle">CAPABILITIES DEVELOPED THROUGH REAL PROJECTS</span>
      </div>

      <div className="ae-grid-12 ae-disciplines-grid">
        {ARSENAL_SKILLS.map((skill) => (
          <div key={skill.id} className="col-span-12 lg:col-span-6">
            <SkillPlaque
              skill={skill}
              selected={selectedId === skill.id}
              connected={connectedIds.has(skill.id)}
              onSelect={onSelectItem}
              onHover={onHoverId}
            />
          </div>
        ))}
      </div>
    </motion.section>
  );
}
