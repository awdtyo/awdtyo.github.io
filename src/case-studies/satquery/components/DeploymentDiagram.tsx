import { ArrowDown, ArrowRight, KeyRound, Server } from "lucide-react";
import { deploymentNodes } from "../content";

export function DeploymentDiagram() {
  return (
    <div className="sq-deploy">
      <div className="sq-deploy-flow" aria-label="Deployment path">
        {deploymentNodes.map((node, index) => (
          <div className="sq-deploy-item" key={node.id}>
            <div className="sq-deploy-node">
              <span className="sq-deploy-kicker">{node.kicker}</span>
              <strong>{node.title}</strong>
              <p>{node.detail}</p>
              <code>{node.meta}</code>
            </div>
            {index < deploymentNodes.length - 1 && (
              <span className="sq-deploy-arrow" aria-hidden="true">
                <ArrowRight size={18} strokeWidth={2} />
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="sq-deploy-facts">
        <div className="sq-deploy-fact">
          <KeyRound size={16} strokeWidth={2} aria-hidden="true" />
          <div>
            <strong>Token stays server-side</strong>
            <p>
              The browser calls <code>/api/gradio/*</code>. The serverless route
              adds <code>Authorization: Bearer $HF_TOKEN</code> before forwarding
              to the Space, so no secret ships in the Vite bundle.
            </p>
          </div>
        </div>

        <div className="sq-deploy-fact">
          <Server size={16} strokeWidth={2} aria-hidden="true" />
          <div>
            <strong>Local dev is a different transport</strong>
            <p>
              With an empty or localhost API base the console uses FastAPI at{" "}
              <code>localhost:8000</code>. Anything else selects the Gradio
              transport, and local Vite calls the Space directly.
            </p>
          </div>
        </div>
      </div>

      <div className="sq-deploy-local">
        <span className="sq-kicker">Queue contract</span>
        <div className="sq-deploy-steps">
          <span>POST /gradio_api/upload</span>
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          <span>POST /call/predict</span>
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          <span>GET /call/predict/&lt;event_id&gt;</span>
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          <span>SSE complete</span>
        </div>
        <p>
          The proxy runs inside a Vercel serverless function. A cold Space also
          has to restore and load the adapter before the GPU call completes, so
          the first request after idle is the fragile one.
        </p>
        <span className="sq-deploy-arrow sq-deploy-arrow--down" aria-hidden="true">
          <ArrowDown size={16} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
