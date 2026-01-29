import { DiagramType, DiagramSuite, UMLDiagram } from "../types";

const BACKEND_URL = "/api/uml/generate";

interface BackendResponse {
  classDiagram: {
    classes: Array<{ name: string; attributes: string[]; methods: string[]; notes?: string }>;
    relationships: Array<any>;
  };
  useCaseDiagram: {
    actors: Array<{ id: string; name: string }>;
    useCases: Array<{ id: string; name: string }>;
    associations: Array<any>;
    systemBoundary: { id: string; name: string };
  };
  sequenceDiagram: {
    participants: Array<{ id: string; name: string; type: string }>;
    messages: Array<{ from: string; to: string; message: string; type: string }>;
  };
  meta: {
    confidence: number;
    patternsDetected: string[];
  };
}

function convertBackendToUML(backend: BackendResponse): DiagramSuite {
  // Convert class diagram to PlantUML format
  const classDefinition = buildClassDiagramUML(backend.classDiagram);

  // Convert use case diagram to PlantUML format
  const useCaseDefinition = buildUseCaseDiagramUML(backend.useCaseDiagram);

  // Convert sequence diagram to PlantUML format
  const sequenceDefinition = buildSequenceDiagramUML(backend.sequenceDiagram);

  return {
    class: {
      definition: classDefinition,
      title: "Class Diagram",
      type: DiagramType.CLASS
    },
    useCase: {
      definition: useCaseDefinition,
      title: "Use Case Diagram",
      type: DiagramType.USE_CASE
    },
    sequence: {
      definition: sequenceDefinition,
      title: "Sequence Diagram",
      type: DiagramType.SEQUENCE
    },
    entities: backend.meta.patternsDetected.map(pattern => ({
      name: capitalizeWord(pattern),
      type: "Pattern",
      relevance: 0.8
    })),
    confidence: backend.meta.confidence,
    umlVersion: "2.5"
  };
}

function capitalizeWord(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

// Helper to sanitize IDs for Mermaid
function sanitizeId(id: string): string {
  // Ensure ID starts with a letter and contains only alphanumeric/underscore
  let safe = id.replace(/[^a-zA-Z0-9_]/g, '_');
  // Mermaid IDs are case sensitive, keep as is but safe chars
  if (!/^[a-zA-Z]/.test(safe)) {
    safe = 'node_' + safe;
  }
  return safe;
}

function buildClassDiagramUML(classDiag: BackendResponse["classDiagram"]): string {
  // CLASS DIAGRAM - UNTOUCHED
  let mermaid = "classDiagram\n";
  mermaid += "  direction TB\n";

  for (const cls of classDiag.classes) {
    const safeName = sanitizeId(cls.name);
    mermaid += `  class ${safeName} {\n`;
    for (const attr of cls.attributes) {
      mermaid += `    ${attr.replace(/:/g, ' ').trim()}\n`;
    }
    for (const method of cls.methods) {
      mermaid += `    ${method.trim()}\n`;
    }
    mermaid += `  }\n`;
    if (cls.notes) {
      mermaid += `  note for ${safeName} "${cls.notes.replace(/"/g, "'")}"\n`;
    }
  }

  for (const rel of classDiag.relationships) {
    const from = sanitizeId(rel.from);
    const to = sanitizeId(rel.to);
    let arrow = "-->";
    if (rel.type === "inheritance") arrow = "--|>";
    if (rel.type === "composition") arrow = "*--";
    if (rel.type === "aggregation") arrow = "o--";

    if (rel.label) {
      mermaid += `  ${from} ${arrow} ${to} : ${rel.label}\n`;
    } else {
      mermaid += `  ${from} ${arrow} ${to}\n`;
    }
  }
  return mermaid;
}

function buildUseCaseDiagramUML(useCaseDiag: BackendResponse["useCaseDiagram"]): string {
  let mermaid = "flowchart TD\n";

  // Use explicit styles at the end to avoid ':::' parser issues
  const styles: string[] = [];

  // System Boundary
  const boundId = sanitizeId(useCaseDiag.systemBoundary.id || 'System');
  mermaid += `  subgraph ${boundId} ["${useCaseDiag.systemBoundary.name}"]\n`;
  mermaid += `    direction TB\n`;

  for (const useCase of useCaseDiag.useCases) {
    const uId = sanitizeId(useCase.id);
    // Use Case: Stadium shape (["Name"])
    mermaid += `    ${uId}(["${useCase.name}"])\n`;
    styles.push(`style ${uId} fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#000`);
  }
  mermaid += `  end\n`;

  // Actors
  for (const actor of useCaseDiag.actors) {
    const aId = sanitizeId(actor.id);
    // Square rect with HTML label for stick figure
    mermaid += `  ${aId}["<i class='fa-solid fa-user fa-xl'></i><br/>${actor.name}"]\n`;
    styles.push(`style ${aId} fill:#ffffff,stroke:none,color:#000,font-weight:bold`);
  }

  // Associations
  for (const assoc of useCaseDiag.associations) {
    if (assoc.actor && assoc.useCase) {
      const aId = sanitizeId(assoc.actor);
      const uId = sanitizeId(assoc.useCase);
      mermaid += `  ${aId} --- ${uId}\n`;
    }

    if (assoc.useCase && assoc.target) {
      const fromId = sanitizeId(assoc.useCase);
      const toId = sanitizeId(assoc.target);
      if (assoc.relation === 'include') {
        mermaid += `  ${fromId} -.->|&lt;&lt;include&gt;&gt;| ${toId}\n`;
      } else if (assoc.relation === 'extend') {
        mermaid += `  ${fromId} -.->|&lt;&lt;extend&gt;&gt;| ${toId}\n`;
      }
    }
  }

  // Append styles at the end
  mermaid += styles.join('\n') + '\n';

  return mermaid;
}

function buildSequenceDiagramUML(seqDiag: BackendResponse["sequenceDiagram"]): string {
  let mermaid = "sequenceDiagram\n";
  mermaid += "  autonumber\n";

  // Participants
  for (const participant of seqDiag.participants) {
    const pId = sanitizeId(participant.id);
    const pName = participant.name.replace(/"/g, "'"); // Sanitize quotes in name

    // Umbrello: 'actor' gives stick figure, 'participant' gives box
    if (participant.type === 'actor') {
      mermaid += `  actor ${pId} as ${pName}\n`;
    } else {
      mermaid += `  participant ${pId} as ${pName}\n`;
    }
  }

  // Messages
  for (const msg of seqDiag.messages) {
    const fromId = sanitizeId(msg.from);
    const toId = sanitizeId(msg.to);
    const label = msg.message.replace(/"/g, "'"); // Sanitize label

    if (msg.type === "call") {
      // Synchronous: ->>
      mermaid += `  ${fromId}->>${toId}: ${label}\n`;
      // Removed activate to prevent errors
    } else if (msg.type === "return") {
      // Return: -->>
      mermaid += `  ${toId}-->>${fromId}: ${label}\n`;
      // Removed deactivate to prevent errors
    } else {
      // Async/Simple: ->
      mermaid += `  ${fromId}->${toId}: ${label}\n`;
    }
  }

  return mermaid;
}

export const generateArchitectureSuite = async (
  requirements: string,
  optimize: boolean = false
): Promise<DiagramSuite> => {
  if (!requirements.trim()) {
    throw new Error("System specifications required.");
  }

  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        requirements
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Backend error: ${response.statusText}`);
    }

    const backend: BackendResponse = await response.json();
    return convertBackendToUML(backend);
  } catch (err: any) {
    if (err instanceof TypeError && err.message.includes("fetch")) {
      throw new Error(
        "Cannot connect to backend. Ensure Node.js backend is running on localhost:3001. Run: cd backend && npm start"
      );
    }
    throw err;
  }
};
