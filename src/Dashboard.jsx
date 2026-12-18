
import { useState } from 'react'
import './Dashboard.css'

function Dashboard({ onBack, profile, onProfileChange }) {
  const [activeTab, setActiveTab] = useState('Overview')

  const update = (field, value) => {
    onProfileChange({ ...profile, [field]: value })
  }

  const tabs = [
    'Overview',
    'Edit Profile',
    'Contact Details',
    'Social Links',
    'Appearance',
  ]

  return (
    <div className="dashboard">
      <aside className="dash-sidebar">
        <a className="dash-brand" href="#dashboard">
          <img src="/gentap-logo.webp" alt="GenTap logo" />
          GenTap
        </a>

        <p className="dash-label">WORKSPACE</p>

        <nav>
          {tabs.map((tab, index) => (
            <button
              key={tab}
              className={activeTab === tab ? 'dash-nav active' : 'dash-nav'}
              onClick={() => setActiveTab(tab)}
            >
              <span>{['◈', '♙', '✉', '◎', '✦'][index]}</span>
              {tab}
            </button>
          ))}
        </nav>

        <div className="dash-sidebar-bottom">
          <div className="dash-user">
            <div className="dash-avatar">MM</div>
            <div>
              <strong>{profile.name}</strong>
              <small>Personal account</small>
            </div>
          </div>
          <span className="dash-powered">POWERED BY GENTAP</span>
        </div>
      </aside>

      <main className="dash-main">
        <header className="dash-topbar">
          <div>
            <p className="dash-breadcrumb">
              WORKSPACE / {activeTab.toUpperCase()}
            </p>
            <h1>{activeTab}</h1>
            <button className="dash-back-button" onClick={onBack}>
              ← Back to public profile
            </button>
          </div>
          <span className="dash-status">● Profile active</span>
        </header>

        {activeTab === 'Overview' && (
          <>
            <section className="dash-welcome">
              <div>
                <p>WELCOME BACK</p>
                <h2>Your digital identity, all in one place.</h2>
                <span>
                  Manage your profile and keep your connections updated.
                </span>
              </div>
              <img
                className="dash-welcome-icon"
                src="/gentap-logo.webp"
                alt="GenTap logo"
              />
            </section>

            <div className="dash-stats">
              <div>
                <small>PROFILE STATUS</small>
                <strong>Active</strong>
                <span>● Published</span>
              </div>
              <div>
                <small>PROFILE COMPLETION</small>
                <strong>85%</strong>
                <span>Keep improving</span>
              </div>
              <div>
                <small>SHARING OPTIONS</small>
                <strong>2</strong>
                <span>QR + Profile Link</span>
              </div>
            </div>

            <section className="dash-panel">
              <div className="dash-panel-heading">
                <div>
                  <p>YOUR DIGITAL CARD</p>
                  <h2>Profile overview</h2>
                </div>
                <button onClick={() => setActiveTab('Edit Profile')}>
                  Edit profile ↗
                </button>
              </div>

              <div className="dash-profile-preview">
                <div className="dash-preview-avatar">MM</div>
                <div>
                  <h3>{profile.name}</h3>
                  <p>{profile.role} at {profile.company}</p>
                  <span>GenTap · Digital Business Profile</span>
                </div>
                <span className="dash-live">LIVE</span>
              </div>
            </section>

            <section className="dash-panel">
              <p className="dash-panel-label">QUICK ACTIONS</p>
              <div className="dash-quick-actions">
                <button onClick={() => setActiveTab('Edit Profile')}>
                  ＋ Edit information
                </button>
                <button onClick={() => setActiveTab('Contact Details')}>
                  ＋ Update contacts
                </button>
                <button onClick={() => setActiveTab('Appearance')}>
                  ✦ Customize design
                </button>
              </div>
            </section>
          </>
        )}

        {activeTab === 'Edit Profile' && (
          <section className="dash-panel">
            <p className="dash-panel-label">PERSONAL INFORMATION</p>
            <h2>Edit your profile</h2>
            {[
              ['name', 'Full name'],
              ['role', 'Designation'],
              ['company', 'Company'],
              ['bio', 'Short introduction'],
            ].map(([field, label]) => (
              <label className="dash-field" key={field}>
                {label}
                {field === 'bio' ? (
                  <textarea
                    value={profile[field]}
                    onChange={e => update(field, e.target.value)}
                  />
                ) : (
                  <input
                    value={profile[field]}
                    onChange={e => update(field, e.target.value)}
                  />
                )}
              </label>
            ))}
            <button
              className="dash-save"
              onClick={() => alert('Demo profile updated!')}
            >
              Save changes
            </button>
          </section>
        )}

        {activeTab === 'Contact Details' && (
          <section className="dash-panel">
            <p className="dash-panel-label">HOW PEOPLE REACH YOU</p>
            <h2>Contact information</h2>
            {[
              ['email', 'Email address'],
              ['phone', 'Phone number'],
              ['website', 'Website'],
            ].map(([field, label]) => (
              <label className="dash-field" key={field}>
                {label}
                <input
                  value={profile[field]}
                  onChange={e => update(field, e.target.value)}
                />
              </label>
            ))}
            <button
              className="dash-save"
              onClick={() => alert('Demo contact details updated!')}
            >
              Save contact details
            </button>
          </section>
        )}

        {activeTab === 'Social Links' && (
          <section className="dash-panel">
            <p className="dash-panel-label">YOUR ONLINE PRESENCE</p>
            <h2>Social media links</h2>
            <p className="dash-description">
              Add your social profiles here. These are sample fields for the
              interface concept.
            </p>
            {[
              'LinkedIn URL',
              'Instagram URL',
              'Facebook URL',
              'X profile URL',
            ].map(label => (
              <label className="dash-field" key={label}>
                {label}
                <input placeholder={`Enter ${label}`} />
              </label>
            ))}
            <button
              className="dash-save"
              onClick={() => alert('Demo social links saved!')}
            >
              Save social links
            </button>
          </section>
        )}

        {activeTab === 'Appearance' && (
          <section className="dash-panel">
            <p className="dash-panel-label">MAKE IT YOURS</p>
            <h2>Profile appearance</h2>
            <p className="dash-description">
              Choose a visual direction for your digital profile.
            </p>
            <div className="dash-themes">
              <button className="theme-choice theme-green">
                Forest Green <span>Selected</span>
              </button>
              <button className="theme-choice theme-gold">
                Golden Accent
              </button>
              <button className="theme-choice theme-light">
                Warm Ivory
              </button>
            </div>
            <p className="dash-description">
              Theme selection is a visual demo and is not connected to the
              public profile yet.
            </p>
          </section>
        )}

        <footer className="dash-footer">
          GENTAP · DIGITAL IDENTITY MANAGEMENT · 2026
        </footer>
      </main>
    </div>
  )
}

export default Dashboard
