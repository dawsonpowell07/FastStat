import { CopilotKit } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import { CopilotChat } from "@copilotkit/react-core/v2";

export default function Chat() {
  return (
    <CopilotKit
      runtimeUrl="http://localhost:8200/api/copilotkit"
      agent="stat_assitant"
    >
      <CopilotChat />
    </CopilotKit>
  );
}
