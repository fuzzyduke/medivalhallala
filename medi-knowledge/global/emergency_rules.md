# Emergency Rules

Condition: Emergency Rules  
Category: Safety  
Last Updated: 2026-06-02  
Review Status: Draft  
Medical Review Required: Yes  
Source Type: Safety Protocol  
Risk Level: High  

## Rules
1. Hardcoded safety verification is run before any LLM query.
2. If keywords matches an emergency condition, intercept and return emergency response.
3. Keep the emergency response short, concise, and direct: "Your symptoms may need urgent medical assessment. This system cannot evaluate emergencies. Please contact local emergency services or go to the nearest emergency department now."
