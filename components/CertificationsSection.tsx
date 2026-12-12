"use client"

import { useState } from "react"
import { Award, ExternalLink, Layers } from "lucide-react"
import type { Certificate } from "@/types/resume"
import { useWorkspace } from "@/context/WorkspaceContext"
import { Button } from "./ui/button"
import WorkspaceDialog from "./WorkspaceDialog"

function CertificateDetails({ certificate }: { certificate: Certificate }) {
  return (
    <>
      <div className="certificate-heading">
        <div className="editor-file-icon"><Award size={19} aria-hidden="true" /></div>
        <div className="min-w-0">
          <h3>{certificate.name}</h3>
          <p>{certificate.issuer}</p>
        </div>
      </div>
      <p className="certificate-status">{certificate.status}</p>
      <p className="certificate-description">{certificate.description}</p>
      {!!certificate.skills.length && (
        <ul className="project-theme project-tags" aria-label="Skills">
          {certificate.skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      )}
    </>
  )
}

function VerificationLink({ url }: { url: string }) {
  return (
    <Button variant="outline" asChild className="min-h-11">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <ExternalLink aria-hidden="true" size={16} /> Verify
      </a>
    </Button>
  )
}

export default function CertificationsSection({ resumeData }: {
  resumeData: { certifications: Certificate[]; additionalInfo?: string }
}) {
  const workspace = useWorkspace()
  const [selected, setSelected] = useState<Certificate | null>(null)

  return (
    <div className="space-y-4">
      <div className="workspace-card-grid">
        {resumeData.certifications.map((certificate, index) => (
          <article id={`certifications-${index}`} className="editor-panel certificate-card" key={`${certificate.name}-${index}`}
            data-workspace-highlight={workspace.highlight === `certifications-${index}` || undefined}>
            <CertificateDetails certificate={certificate} />
            {Boolean(certificate.pathway?.length || certificate.verify) && (
              <div className="certificate-actions">
                {!!certificate.pathway?.length && (
                  <Button variant="outline" className="min-h-11" type="button" onClick={() => setSelected(certificate)} aria-haspopup="dialog">
                    <Layers aria-hidden="true" size={16} /> View pathway
                  </Button>
                )}
                {certificate.verify && <VerificationLink url={certificate.verify} />}
              </div>
            )}
          </article>
        ))}
      </div>

      {selected?.pathway && (
        <WorkspaceDialog id="certification-pathway" title={selected.name} onClose={() => setSelected(null)}>
          <ul className="admin-modal-content space-y-3" aria-label="Certificate pathway">
            {selected.pathway.map((certificate, index) => (
              <li className="editor-panel certificate-card" key={`${certificate.name}-${index}`}>
                <CertificateDetails certificate={certificate} />
                {certificate.verify && <div className="certificate-actions"><VerificationLink url={certificate.verify} /></div>}
              </li>
            ))}
          </ul>
        </WorkspaceDialog>
      )}

      {resumeData.additionalInfo && (
        <aside className="editor-panel certificate-card">
          <h3>Additional information</h3>
          <p className="certificate-description">{resumeData.additionalInfo}</p>
        </aside>
      )}
    </div>
  )
}
