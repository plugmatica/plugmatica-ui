import * as React from "react";
// Static API reference: fixed scenarios need no executable Storybook args.
// Text comes from the actual exported TypeScript declarations, not docgen.
type Prop = {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue: string;
  origin: string;
};
type Contract = {
  name: string;
  source: string;
  description: string;
  contract: string;
  props: Prop[];
};

export function ApiReference({ contracts }: { contracts: Contract[] }) {
  return (
    <React.Fragment>
      <section
        aria-label="Component API reference"
        style={{ marginBlock: "1rem 2rem" }}
      >
        <p>
          Read-only public TypeScript prop contracts. Examples retain their own
          interactions and state; edit the original demo file to change its
          configuration. Inherited native HTML attributes are omitted;
          conditional types and overloads are defined by the declaration.
        </p>
        {contracts.map((contract) => (
          <div key={contract.name} style={{ marginBlock: "1.5rem" }}>
            <h4>{contract.name}</h4>
            {contract.description && (
              <p style={{ whiteSpace: "pre-line" }}>{contract.description}</p>
            )}
            {contract.props.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                  }}
                >
                  <thead>
                    <tr>
                      {[
                        "Prop",
                        "Type",
                        "Required",
                        "Default (documented)",
                        "Description",
                      ].map((label) => (
                        <th
                          key={label}
                          style={{
                            padding: "0.5rem",
                            borderBottom: "1px solid currentColor",
                          }}
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {contract.props.map((prop) => (
                      <tr key={prop.name}>
                        <td style={{ padding: "0.5rem", verticalAlign: "top" }}>
                          <code>{prop.name}</code>
                        </td>
                        <td style={{ padding: "0.5rem", verticalAlign: "top" }}>
                          <code
                            style={{
                              whiteSpace: "pre-wrap",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {prop.type}
                          </code>
                        </td>
                        <td style={{ padding: "0.5rem", verticalAlign: "top" }}>
                          {prop.required ? "Yes" : "No"}
                        </td>
                        <td style={{ padding: "0.5rem", verticalAlign: "top" }}>
                          {prop.defaultValue ? (
                            <code>{prop.defaultValue}</code>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td
                          style={{
                            padding: "0.5rem",
                            verticalAlign: "top",
                            whiteSpace: "pre-line",
                          }}
                        >
                          {prop.description}
                          {prop.origin !== "Declared" && (
                            <small style={{ display: "block", opacity: 0.75 }}>
                              {prop.origin}
                            </small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>
                See the source contract below for inherited or aliased props.
              </p>
            )}
            <details open={contract.props.length === 0}>
              <summary>TypeScript declaration / signature</summary>
              <pre style={{ overflowX: "auto", whiteSpace: "pre-wrap" }}>
                <code>{contract.contract}</code>
              </pre>
              <small>
                <code>{contract.source}</code>
              </small>
            </details>
          </div>
        ))}
      </section>
    </React.Fragment>
  );
}
