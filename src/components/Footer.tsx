import { ChaiMark } from './icons'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="foot-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <ChaiMark size={28} />
              <strong style={{ color: '#fff', fontFamily: 'var(--serif)' }}>
                Risk Categorization Tool
              </strong>
            </div>
            <p>
              An interactive companion to the Coalition for Health AI (CHAI) Risk Categorization Tool
              (v3), for evaluating Life &amp; Patient Safety and Technology &amp; Data risks of health
              AI solutions before deployment.
            </p>
          </div>
          <div>
            <h4>Coalition for Health AI</h4>
            <p>
              <a href="https://chai.org" target="_blank" rel="noreferrer">
                chai.org
              </a>
              <br />
              Get in touch: <a href="mailto:admin@chai.org">admin@chai.org</a>
            </p>
          </div>
        </div>
        <p className="disclaimer">
          Content adapted from the CHAI Risk Categorization Tool User Guide (June 2026). This tool
          supports early AI governance and does not produce a single risk score; it highlights key
          dimensions of risk to guide further assessment, mitigation, and monitoring. If your AI
          solution qualifies as Software as a Medical Device (SaMD), follow FDA regulations and
          guidance. All data you enter stays in your browser and is never transmitted to a server.
        </p>
      </div>
    </footer>
  )
}
