import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig(({ mode }) => {
	const isStaging = mode === "staging";
	return {
		accountId: "<ACCOUNT_ID>",
		complianceRegion: "public",
		worker: {
			name: isStaging ? "example-staging" : "example-worker",
			entrypoint,
			compatibilityDate: "<COMPATIBILITY_DATE>",
			env: {
				MESSAGE: bindings.text(isStaging ? "staging" : "production"),
			},
			triggers: [triggers.scheduled({ schedule: "0 * * * *" })],
		},
	};
});
