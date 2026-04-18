import fs from "node:fs";

function fixFile(path, callback) {
  if (fs.existsSync(path)) {
    const content = fs.readFileSync(path, "utf8");
    fs.writeFileSync(path, callback(content));
  }
}

// Fix lib/firebase.ts
fixFile("lib/firebase.ts", (c) => c.replace(/databaseId: 'fisioflow-sp',/g, ""));

// Fix app/actions/ai.ts types
fixFile("app/actions/ai.ts", (c) =>
  c.replace(/async function (.*?) : Promise<any> {/g, "async function $1 : Promise<any> {")
);

// Fix app/patients/[id]/evolution/page.tsx
fixFile("app/patients/[id]/evolution/page.tsx", (c) => {
  return c.replace(
    /const response = await transcribeAudio\(base64\);/g,
    "const response: any = await transcribeAudio(base64);"
  );
});

// Fix app/protocols/page.tsx
fixFile("app/protocols/page.tsx", (c) => {
  return c.replace(
    /const result = await generateText\(prompt\);/g,
    "const result: any = await generateText(prompt);"
  );
});

// Fix components/PatientRiskRadar.tsx
fixFile("components/PatientRiskRadar.tsx", (c) => {
  return c.replace(
    /const result = await generateAssistantContextualResponse\(userQuery, context\);/g,
    "const result: any = await generateAssistantContextualResponse(userQuery, context);"
  );
});
