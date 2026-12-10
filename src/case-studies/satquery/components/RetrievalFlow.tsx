import { ArrowRight, MapPin } from "lucide-react";
import {
  bengaluruAoi,
  retrievalSteps,
  verifiedScenes,
} from "../content";

export function RetrievalFlow() {
  return (
    <div className="sq-retrieval">
      <div className="sq-retrieval-flow">
        {retrievalSteps.map((step, index) => (
          <div className="sq-retrieval-step" key={step.index}>
            <div className="sq-retrieval-step-head">
              <span className="sq-retrieval-index">{step.index}</span>
              <span className="sq-retrieval-value">{step.value}</span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
            {index < retrievalSteps.length - 1 && (
              <ArrowRight
                className="sq-retrieval-arrow"
                size={17}
                strokeWidth={2}
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>

      <div className="sq-aoi-card">
        <div className="sq-aoi-head">
          <span className="sq-kicker">
            <MapPin size={13} strokeWidth={2} aria-hidden="true" />
            Verified for this case study
          </span>
          <span className="sq-aoi-place">{bengaluruAoi.place}</span>
        </div>

        <dl className="sq-aoi-facts">
          <div>
            <dt>Centre</dt>
            <dd>
              {bengaluruAoi.lat.toFixed(7)}, {bengaluruAoi.lon.toFixed(7)}
            </dd>
          </div>
          <div>
            <dt>BBox</dt>
            <dd>
              {bengaluruAoi.bbox.map((value) => value.toFixed(6)).join(", ")}
            </dd>
          </div>
          <div>
            <dt>Tile</dt>
            <dd>{bengaluruAoi.tile}</dd>
          </div>
        </dl>

        <div className="sq-scene-list">
          {verifiedScenes.map((scene) => (
            <div className="sq-scene" key={scene.role}>
              <div className="sq-scene-role">
                <span>{scene.role}</span>
                <small>{scene.cloud === "—" ? "radar" : `${scene.cloud} cloud`}</small>
              </div>
              <div className="sq-scene-copy">
                <code>{scene.scene}</code>
                <span>
                  {scene.date} · {scene.note}
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="sq-aoi-note">
          These scene IDs were resolved against Planetary Computer STAC for the
          documented 2 km AOI. The imagery on this page is rendered from that
          real Sentinel data for this case study — it is not a repository asset
          or a mock-up. Sentinel data © Copernicus (2026), accessed through
          Microsoft Planetary Computer.
        </p>
      </div>
    </div>
  );
}
