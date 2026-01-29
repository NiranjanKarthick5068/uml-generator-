const express = require('express');
const router = express.Router();
const parser = require('../lib/parser');
const generator = require('../lib/generator');

// GET handler for helpful error message
router.get('/generate', (req, res) => {
  return res.status(405).json({ error: 'POST method required. Use POST /api/uml/generate with {"requirements": "..."} body.' });
});

router.post('/generate', (req, res) => {
  try {
    const { requirements } = req.body || {};
    if (!requirements || typeof requirements !== 'string' || requirements.trim().length < 5) {
      return res.status(400).json({ error: 'Invalid request: "requirements" must be a non-empty string.' });
    }

    // Parse requirements into structured patterns/entities
    const parseResult = parser.parseRequirements(requirements);

    // Generate UMLs deterministically from parsed data
    const umls = generator.generateUML(parseResult);

    // Meta: simple confidence heuristic
    const confidence = Math.max(0.5, Math.min(0.99, 0.75 + (umls.meta.inferredPatternsCount || 0) * 0.05));

    return res.json({
      classDiagram: umls.classDiagram,
      useCaseDiagram: umls.useCaseDiagram,
      sequenceDiagram: umls.sequenceDiagram,
      meta: {
        confidence: Number(confidence.toFixed(2)),
        patternsDetected: umls.meta.patternsDetected || []
      }
    });
  } catch (err) {
    console.error('Error in /api/uml/generate:', err);
    return res.status(500).json({ error: 'Failed to generate UMLs' });
  }
});

module.exports = router;
