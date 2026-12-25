
import { useEffect, useRef, useState } from 'react'
import './Dashboard.css'
import { apiRequest } from './services/api'

const DEFAULT_THEME = {
  theme_mode: 'light',
  primary_color: '#073F35',
  secondary_color: '#F2B44B',
  background_color: '#F8F4E9',
  text_color: '#052F28',
  font_family: 'Inter',
  enable_animations: true,
  enable_3d_effects: false,
}

const EMPTY_SOCIAL = {
  platform: 'linkedin',
  label: '',
  url: '',
  display_order: 0,
  is_visible: true,
}

const EMPTY_SERVICE = {
  title: '',
  description: '',
  icon: '',
  display_order: 0,
  is_visible: true,
}

const EMPTY_PROJECT = {
  title: '',
  description: '',
  project_url: '',
  display_order: 0,
  is_featured: false,
  is_visible: true,
}

const tabs = [
  'Overview',
  'Edit Profile',
  'Contact Details',
  'Social Links',
  'Services',
  'Projects',
  'Appearance',
]

function Dashboard({ onBack, onLogout, profile, onProfileChange }) {
  const [activeTab, setActiveTab] = useState('Overview')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState(false)

  const [socialLinks, setSocialLinks] = useState([])
  const [services, setServices] = useState([])
  const [projects, setProjects] = useState([])
  const [theme, setTheme] = useState(DEFAULT_THEME)

  const [socialForm, setSocialForm] = useState(EMPTY_SOCIAL)
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE)
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT)

  const [editingSocial, setEditingSocial] = useState(null)
  const [editingService, setEditingService] = useState(null)
  const [editingProject, setEditingProject] = useState(null)

  const [projectImage, setProjectImage] = useState(null)
  const [profileImageFile, setProfileImageFile] = useState(null)
  const [coverImageFile, setCoverImageFile] = useState(null)
  const [profileImagePreview, setProfileImagePreview] = useState('')
  const [coverImagePreview, setCoverImagePreview] = useState('')

  const [savingSocial, setSavingSocial] = useState(false)
  const [savingService, setSavingService] = useState(false)
  const [savingProject, setSavingProject] = useState(false)
  const [savingTheme, setSavingTheme] = useState(false)
  const [themeExists, setThemeExists] = useState(false)

  const previewUrls = useRef(new Set())

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url))
      previewUrls.current.clear()
    }
  }, [])

  const showMessage = (message, error = false) => {
    setSaveMessage(message)
    setSaveError(error)
  }

  const update = (field, value) => {
    onProfileChange({ ...profile, [field]: value })
    setSaveMessage('')
  }

  const loadDashboardData = async () => {
    setLoading(true)
    showMessage('')

    try {
      const results = await Promise.allSettled([
        apiRequest('/cards/social-links/'),
        apiRequest('/cards/services/'),
        apiRequest('/cards/projects/'),
        apiRequest('/cards/theme/'),
      ])

      if (results[0].status === 'fulfilled') {
        const data = results[0].value
        setSocialLinks(Array.isArray(data) ? data : data.results || [])
      } else {
        console.error('Could not load social links:', results[0].reason)
      }

      if (results[1].status === 'fulfilled') {
        const data = results[1].value
        setServices(Array.isArray(data) ? data : data.results || [])
      } else {
        console.error('Could not load services:', results[1].reason)
      }

      if (results[2].status === 'fulfilled') {
        const data = results[2].value
        setProjects(Array.isArray(data) ? data : data.results || [])
      } else {
        console.error('Could not load projects:', results[2].reason)
      }

      if (results[3].status === 'fulfilled') {
        setTheme({
          ...DEFAULT_THEME,
          ...(results[3].value?.theme || {}),
        })
        setThemeExists(true)
      } else if (results[3].reason?.status === 404) {
        try {
          const created = await apiRequest('/cards/theme/', {
            method: 'POST',
            body: JSON.stringify(DEFAULT_THEME),
          })

          setTheme({
            ...DEFAULT_THEME,
            ...(created?.theme || {}),
          })
          setThemeExists(true)
        } catch (error) {
          setThemeExists(false)
          showMessage(
            error.message || 'Could not initialize appearance settings.',
            true
          )
        }
      } else {
        setThemeExists(false)
        showMessage(
          results[3].reason?.message ||
            'Could not load appearance settings.',
          true
        )
      }
    } catch (error) {
      showMessage(error.message || 'Could not load dashboard data.', true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  // Save basic profile information.
  const handleSaveProfile = async () => {
    setSaving(true)
    showMessage('')

    try {
      const data = await apiRequest('/profiles/me/', {
        method: 'PATCH',
        body: JSON.stringify({
          name: profile.name,
          role: profile.role,
          company: profile.company,
          bio: profile.bio,
        }),
      })

      const updatedProfile = data.profile || data
      onProfileChange({ ...profile, ...updatedProfile })
      showMessage('Profile updated successfully!')
    } catch (error) {
      showMessage(error.message || 'Could not save your profile.', true)
    } finally {
      setSaving(false)
    }
  }

  // Control whether the public profile link is accessible.
  const handleVisibilityChange = async () => {
    const nextVisibility = profile.is_public === false

    setSaving(true)
    showMessage('')

    try {
      const data = await apiRequest('/profiles/me/', {
        method: 'PATCH',
        body: JSON.stringify({
          is_public: nextVisibility,
        }),
      })

      const updatedProfile = data.profile || data

      onProfileChange({
        ...profile,
        ...updatedProfile,
        is_public: nextVisibility,
      })

      showMessage(
        nextVisibility
          ? 'Your profile is now public.'
          : 'Your profile is now private.'
      )
    } catch (error) {
      showMessage(
        error.message || 'Could not update profile visibility.',
        true
      )
    } finally {
      setSaving(false)
    }
  }

  // Profile and cover image uploads.
  const handleImageSelection = (event, imageType) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showMessage('Please select a valid image file.', true)
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage('Please choose an image smaller than 5 MB.', true)
      event.target.value = ''
      return
    }

    const previewUrl = URL.createObjectURL(file)
    previewUrls.current.add(previewUrl)

    if (imageType === 'profile') {
      if (profileImagePreview) {
        URL.revokeObjectURL(profileImagePreview)
        previewUrls.current.delete(profileImagePreview)
      }
      setProfileImageFile(file)
      setProfileImagePreview(previewUrl)
    } else {
      if (coverImagePreview) {
        URL.revokeObjectURL(coverImagePreview)
        previewUrls.current.delete(coverImagePreview)
      }
      setCoverImageFile(file)
      setCoverImagePreview(previewUrl)
    }

    showMessage('')
  }

  const handleSaveImages = async () => {
    if (!profileImageFile && !coverImageFile) {
      showMessage('Please choose an image first.', true)
      return
    }

    setSaving(true)
    showMessage('')

    try {
      const formData = new FormData()

      if (profileImageFile) {
        formData.append('profile_image', profileImageFile)
      }

      if (coverImageFile) {
        formData.append('cover_image', coverImageFile)
      }

      const data = await apiRequest('/profiles/me/', {
        method: 'PATCH',
        body: formData,
      })

      const updatedProfile = data.profile || data
      onProfileChange({ ...profile, ...updatedProfile })

      setProfileImageFile(null)
      setCoverImageFile(null)

      if (profileImagePreview) {
        URL.revokeObjectURL(profileImagePreview)
        previewUrls.current.delete(profileImagePreview)
      }

      if (coverImagePreview) {
        URL.revokeObjectURL(coverImagePreview)
        previewUrls.current.delete(coverImagePreview)
      }

      setProfileImagePreview('')
      setCoverImagePreview('')
      showMessage('Profile images uploaded successfully!')
    } catch (error) {
      showMessage(error.message || 'Could not upload profile images.', true)
    } finally {
      setSaving(false)
    }
  }

  // Contact details.
  const handleSaveContact = async () => {
    setSaving(true)
    showMessage('')

    try {
      const data = await apiRequest('/profiles/me/', {
        method: 'PATCH',
        body: JSON.stringify({
          email: profile.email,
          phone: profile.phone,
          website: profile.website,
          location: profile.location || '',
        }),
      })

      const updatedProfile = data.profile || data
      onProfileChange({ ...profile, ...updatedProfile })
      showMessage('Contact details saved successfully!')
    } catch (error) {
      showMessage(error.message || 'Could not save contact details.', true)
    } finally {
      setSaving(false)
    }
  }

  // Social links.
  const handleSocialSubmit = async (event) => {
    event.preventDefault()
    setSavingSocial(true)
    showMessage('')

    try {
      const endpoint = editingSocial
        ? `/cards/social-links/${editingSocial}/`
        : '/cards/social-links/'

      const data = await apiRequest(endpoint, {
        method: editingSocial ? 'PATCH' : 'POST',
        body: JSON.stringify(socialForm),
      })

      if (editingSocial) {
        setSocialLinks((previous) =>
          previous.map((item) =>
            item.id === editingSocial ? data : item
          )
        )
        showMessage('Social link updated successfully!')
      } else {
        setSocialLinks((previous) => [...previous, data])
        showMessage('Social link added successfully!')
      }

      setSocialForm(EMPTY_SOCIAL)
      setEditingSocial(null)
    } catch (error) {
      showMessage(error.message || 'Could not save social link.', true)
    } finally {
      setSavingSocial(false)
    }
  }

  const editSocial = (item) => {
    setEditingSocial(item.id)
    setSocialForm({
      platform: item.platform,
      label: item.label || '',
      url: item.url,
      display_order: item.display_order,
      is_visible: item.is_visible,
    })
    showMessage('')
  }

  const deleteSocial = async (id) => {
    if (!window.confirm('Delete this social link?')) return

    try {
      await apiRequest(`/cards/social-links/${id}/`, {
        method: 'DELETE',
      })

      setSocialLinks((previous) =>
        previous.filter((item) => item.id !== id)
      )
      showMessage('Social link deleted.')
    } catch (error) {
      showMessage(error.message || 'Could not delete social link.', true)
    }
  }

  // Services.
  const handleServiceSubmit = async (event) => {
    event.preventDefault()
    setSavingService(true)
    showMessage('')

    try {
      const endpoint = editingService
        ? `/cards/services/${editingService}/`
        : '/cards/services/'

      const data = await apiRequest(endpoint, {
        method: editingService ? 'PATCH' : 'POST',
        body: JSON.stringify(serviceForm),
      })

      if (editingService) {
        setServices((previous) =>
          previous.map((item) =>
            item.id === editingService ? data : item
          )
        )
        showMessage('Service updated successfully!')
      } else {
        setServices((previous) => [...previous, data])
        showMessage('Service added successfully!')
      }

      setServiceForm(EMPTY_SERVICE)
      setEditingService(null)
    } catch (error) {
      showMessage(error.message || 'Could not save service.', true)
    } finally {
      setSavingService(false)
    }
  }

  const editService = (item) => {
    setEditingService(item.id)
    setServiceForm({
      title: item.title,
      description: item.description || '',
      icon: item.icon || '',
      display_order: item.display_order,
      is_visible: item.is_visible,
    })
    showMessage('')
  }

  const deleteService = async (id) => {
    if (!window.confirm('Delete this service?')) return

    try {
      await apiRequest(`/cards/services/${id}/`, {
        method: 'DELETE',
      })

      setServices((previous) =>
        previous.filter((item) => item.id !== id)
      )
      showMessage('Service deleted.')
    } catch (error) {
      showMessage(error.message || 'Could not delete service.', true)
    }
  }

  // Projects.
  const handleProjectSubmit = async (event) => {
    event.preventDefault()
    setSavingProject(true)
    showMessage('')

    try {
      const formData = new FormData()

      Object.entries(projectForm).forEach(([key, value]) => {
        formData.append(key, value)
      })

      if (projectImage) {
        formData.append('image', projectImage)
      }

      const endpoint = editingProject
        ? `/cards/projects/${editingProject}/`
        : '/cards/projects/'

      const data = await apiRequest(endpoint, {
        method: editingProject ? 'PATCH' : 'POST',
        body: formData,
      })

      if (editingProject) {
        setProjects((previous) =>
          previous.map((item) =>
            item.id === editingProject ? data : item
          )
        )
        showMessage('Project updated successfully!')
      } else {
        setProjects((previous) => [...previous, data])
        showMessage('Project added successfully!')
      }

      setProjectForm(EMPTY_PROJECT)
      setProjectImage(null)
      setEditingProject(null)
    } catch (error) {
      showMessage(error.message || 'Could not save project.', true)
    } finally {
      setSavingProject(false)
    }
  }

  const editProject = (item) => {
    setEditingProject(item.id)
    setProjectForm({
      title: item.title,
      description: item.description || '',
      project_url: item.project_url || '',
      display_order: item.display_order,
      is_featured: item.is_featured,
      is_visible: item.is_visible,
    })
    setProjectImage(null)
    showMessage('')
  }

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this project?')) return

    try {
      await apiRequest(`/cards/projects/${id}/`, {
        method: 'DELETE',
      })

      setProjects((previous) =>
        previous.filter((item) => item.id !== id)
      )
      showMessage('Project deleted.')
    } catch (error) {
      showMessage(error.message || 'Could not delete project.', true)
    }
  }

  // Appearance settings.
  const handleSaveTheme = async () => {
    setSavingTheme(true)
    showMessage('')

    try {
      const data = await apiRequest('/cards/theme/', {
        method: themeExists ? 'PATCH' : 'POST',
        body: JSON.stringify(theme),
      })

      setTheme({
        ...DEFAULT_THEME,
        ...(data?.theme || theme),
      })

      setThemeExists(true)
      showMessage('Appearance settings saved successfully!')
    } catch (error) {
      showMessage(error.message || 'Could not save appearance settings.', true)
    } finally {
      setSavingTheme(false)
    }
  }

  const updateTheme = (field, value) => {
    setTheme((previous) => ({
      ...previous,
      [field]: value,
    }))
    showMessage('')
  }

  const renderMessage = () =>
    saveMessage ? (
      <p
        role="status"
        style={{
          color: saveError ? '#ffb4a9' : '#9ce0b5',
          fontSize: '13px',
          margin: '15px 0',
        }}
      >
        {saveMessage}
      </p>
    ) : null

  const renderField = (label, value, onChange, type = 'text') => (
    <label className="dash-field" key={label}>
      {label}
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )

  const initials = (profile.name || 'GenTap')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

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
              onClick={() => {
                setActiveTab(tab)
                showMessage('')
              }}
            >
              <span>{['◈', '♙', '✉', '◎', '✳', '▧', '✦'][index]}</span>
              {tab}
            </button>
          ))}
        </nav>

        <div className="dash-sidebar-bottom">
          <div className="dash-user">
            <div className="dash-avatar">{initials}</div>
            <div>
              <strong>{profile.name || 'Your profile'}</strong>
              <small>Personal account</small>
            </div>
          </div>

          <button
            type="button"
            className="dash-back-button"
            onClick={onLogout}
            style={{ width: '100%', marginTop: 14 }}
          >
            Log out
          </button>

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

          <span className="dash-status">
            ● {profile.is_public === false ? 'Profile private' : 'Profile active'}
          </span>
        </header>

        {loading ? (
          <section className="dash-panel">
            <h2>Loading your dashboard...</h2>
            <p className="dash-description">
              Fetching your GenTap information.
            </p>
          </section>
        ) : (
          <>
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
                    <strong>
                      {profile.is_public === false ? 'Private' : 'Active'}
                    </strong>
                    <span>● Digital profile</span>
                  </div>
                  <div>
                    <small>SOCIAL LINKS</small>
                    <strong>{socialLinks.length}</strong>
                    <span>Saved connections</span>
                  </div>
                  <div>
                    <small>CONTENT ITEMS</small>
                    <strong>{services.length + projects.length}</strong>
                    <span>
                      {services.length} services · {projects.length} projects
                    </span>
                  </div>
                </div>

                <section className="dash-panel">
                  <p className="dash-panel-label">PROFILE VISIBILITY</p>
                  <h2>Control your digital identity</h2>
                  <p className="dash-description">
                    Choose whether people can access your GenTap digital
                    business card using its public profile link.
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 16,
                      marginTop: 20,
                    }}
                  >
                    <div>
                      <strong>
                        {profile.is_public === false
                          ? 'Private profile'
                          : 'Public profile'}
                      </strong>
                      <p className="dash-description">
                        {profile.is_public === false
                          ? 'Your public profile is currently unavailable.'
                          : 'People with your profile link can view your card.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="dash-save"
                      disabled={saving}
                      onClick={handleVisibilityChange}
                    >
                      {saving
                        ? 'Updating...'
                        : profile.is_public === false
                          ? 'Make profile public'
                          : 'Make profile private'}
                    </button>
                  </div>

                  {renderMessage()}
                </section>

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
                    {profile.profile_image ? (
                      <img
                        className="dash-preview-avatar"
                        src={profile.profile_image}
                        alt={profile.name}
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="dash-preview-avatar">{initials}</div>
                    )}

                    <div>
                      <h3>{profile.name}</h3>
                      <p>{profile.role} at {profile.company}</p>
                      <span>GenTap · Digital Business Profile</span>
                    </div>

                    <span className="dash-live">
                      {profile.is_public === false ? 'PRIVATE' : 'LIVE'}
                    </span>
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
                    <button onClick={() => setActiveTab('Social Links')}>
                      ＋ Manage social links
                    </button>
                    <button onClick={() => setActiveTab('Services')}>
                      ＋ Manage services
                    </button>
                    <button onClick={() => setActiveTab('Projects')}>
                      ＋ Manage projects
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

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 18,
                    margin: '20px 0 26px',
                  }}
                >
                  <div
                    style={{
                      padding: 16,
                      border: '1px solid #ffffff25',
                      borderRadius: 14,
                      background: '#052f28',
                    }}
                  >
                    <strong style={{ color: '#f8f4e9', fontSize: 13 }}>
                      Profile photo
                    </strong>
                    <p className="dash-description">
                      Choose a square image. Maximum size: 5 MB.
                    </p>

                    <img
                      src={profileImagePreview || profile.profile_image || ''}
                      alt="Profile preview"
                      style={{
                        width: 112,
                        height: 112,
                        margin: '10px 0',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid #f2b44b',
                        display:
                          profileImagePreview || profile.profile_image
                            ? 'block'
                            : 'none',
                      }}
                    />

                    <label className="dash-field">
                      Upload profile photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) =>
                          handleImageSelection(event, 'profile')
                        }
                      />
                    </label>

                    {profileImageFile && (
                      <small className="dash-description">
                        Selected: {profileImageFile.name}
                      </small>
                    )}
                  </div>

                  <div
                    style={{
                      padding: 16,
                      border: '1px solid #ffffff25',
                      borderRadius: 14,
                      background: '#052f28',
                    }}
                  >
                    <strong style={{ color: '#f8f4e9', fontSize: 13 }}>
                      Cover image
                    </strong>
                    <p className="dash-description">
                      Choose a wide image for your card header. Maximum size: 5 MB.
                    </p>

                    <img
                      src={coverImagePreview || profile.cover_image || ''}
                      alt="Cover preview"
                      style={{
                        width: '100%',
                        height: 112,
                        margin: '10px 0',
                        borderRadius: 10,
                        objectFit: 'cover',
                        border: '1px solid #f2b44b55',
                        display:
                          coverImagePreview || profile.cover_image
                            ? 'block'
                            : 'none',
                      }}
                    />

                    <label className="dash-field">
                      Upload cover image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) =>
                          handleImageSelection(event, 'cover')
                        }
                      />
                    </label>

                    {coverImageFile && (
                      <small className="dash-description">
                        Selected: {coverImageFile.name}
                      </small>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="dash-save"
                  onClick={handleSaveImages}
                  disabled={saving || (!profileImageFile && !coverImageFile)}
                >
                  {saving ? 'Uploading...' : 'Save profile images'}
                </button>

                {renderField('Full name', profile.name, (value) =>
                  update('name', value)
                )}

                {renderField('Designation', profile.role, (value) =>
                  update('role', value)
                )}

                {renderField('Company', profile.company, (value) =>
                  update('company', value)
                )}

                <label className="dash-field">
                  Short introduction
                  <textarea
                    value={profile.bio || ''}
                    onChange={(event) => update('bio', event.target.value)}
                  />
                </label>

                {renderMessage()}

                <button
                  className="dash-save"
                  onClick={handleSaveProfile}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </section>
            )}

            {activeTab === 'Contact Details' && (
              <section className="dash-panel">
                <p className="dash-panel-label">HOW PEOPLE REACH YOU</p>
                <h2>Contact information</h2>

                {renderField('Email address', profile.email, (value) =>
                  update('email', value), 'email'
                )}

                {renderField('Phone number', profile.phone, (value) =>
                  update('phone', value), 'tel'
                )}

                {renderField('Website', profile.website, (value) =>
                  update('website', value), 'url'
                )}

                {renderField('Location', profile.location, (value) =>
                  update('location', value)
                )}

                {renderMessage()}

                <button
                  className="dash-save"
                  onClick={handleSaveContact}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save contact details'}
                </button>
              </section>
            )}

            {activeTab === 'Social Links' && (
              <section className="dash-panel">
                <p className="dash-panel-label">YOUR ONLINE PRESENCE</p>
                <h2>Manage social links</h2>
                <p className="dash-description">
                  Add the social and professional platforms you want to display.
                </p>

                <form onSubmit={handleSocialSubmit}>
                  <label className="dash-field">
                    Platform
                    <select
                      value={socialForm.platform}
                      onChange={(event) =>
                        setSocialForm({
                          ...socialForm,
                          platform: event.target.value,
                        })
                      }
                    >
                      {[
                        ['linkedin', 'LinkedIn'],
                        ['instagram', 'Instagram'],
                        ['facebook', 'Facebook'],
                        ['github', 'GitHub'],
                        ['twitter', 'X / Twitter'],
                        ['youtube', 'YouTube'],
                        ['whatsapp', 'WhatsApp'],
                        ['telegram', 'Telegram'],
                        ['website', 'Website'],
                        ['other', 'Other'],
                      ].map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {renderField('Label (optional)', socialForm.label, (value) =>
                    setSocialForm({ ...socialForm, label: value })
                  )}

                  {renderField('Profile URL', socialForm.url, (value) =>
                    setSocialForm({ ...socialForm, url: value })
                  , 'url')}

                  <label className="dash-field">
                    <span>
                      <input
                        type="checkbox"
                        checked={socialForm.is_visible}
                        onChange={(event) =>
                          setSocialForm({
                            ...socialForm,
                            is_visible: event.target.checked,
                          })
                        }
                      />
                      {' '}Show this link on my public card
                    </span>
                  </label>

                  {renderField(
                    'Display order',
                    socialForm.display_order,
                    (value) =>
                      setSocialForm({
                        ...socialForm,
                        display_order: Number(value),
                      }),
                    'number'
                  )}

                  {renderMessage()}

                  <button className="dash-save" disabled={savingSocial}>
                    {savingSocial
                      ? 'Saving...'
                      : editingSocial
                        ? 'Update link'
                        : 'Add social link'}
                  </button>

                  {editingSocial && (
                    <button
                      type="button"
                      className="dash-back-button"
                      onClick={() => {
                        setEditingSocial(null)
                        setSocialForm(EMPTY_SOCIAL)
                      }}
                    >
                      Cancel editing
                    </button>
                  )}
                </form>

                <h2 style={{ marginTop: 30 }}>Your saved links</h2>

                {socialLinks.length === 0 && (
                  <p className="dash-description">
                    No social links added yet.
                  </p>
                )}

                {socialLinks.map((item) => (
                  <div className="dash-panel" key={item.id}>
                    <strong>{item.label || item.platform}</strong>
                    <p className="dash-description">{item.url}</p>
                    <p className="dash-description">
                      {item.is_visible ? 'Visible on card' : 'Hidden from card'}
                    </p>
                    <button
                      className="dash-back-button"
                      onClick={() => editSocial(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="dash-back-button"
                      onClick={() => deleteSocial(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </section>
            )}

            {activeTab === 'Services' && (
              <section className="dash-panel">
                <p className="dash-panel-label">WHAT YOU OFFER</p>
                <h2>Manage your services</h2>

                <form onSubmit={handleServiceSubmit}>
                  {renderField('Service title', serviceForm.title, (value) =>
                    setServiceForm({ ...serviceForm, title: value })
                  )}

                  <label className="dash-field">
                    Description
                    <textarea
                      value={serviceForm.description}
                      onChange={(event) =>
                        setServiceForm({
                          ...serviceForm,
                          description: event.target.value,
                        })
                      }
                    />
                  </label>

                  {renderField('Icon (optional)', serviceForm.icon, (value) =>
                    setServiceForm({ ...serviceForm, icon: value })
                  )}

                  <label className="dash-field">
                    <span>
                      <input
                        type="checkbox"
                        checked={serviceForm.is_visible}
                        onChange={(event) =>
                          setServiceForm({
                            ...serviceForm,
                            is_visible: event.target.checked,
                          })
                        }
                      />
                      {' '}Show this service on my public card
                    </span>
                  </label>

                  {renderField(
                    'Display order',
                    serviceForm.display_order,
                    (value) =>
                      setServiceForm({
                        ...serviceForm,
                        display_order: Number(value),
                      }),
                    'number'
                  )}

                  {renderMessage()}

                  <button className="dash-save" disabled={savingService}>
                    {savingService
                      ? 'Saving...'
                      : editingService
                        ? 'Update service'
                        : 'Add service'}
                  </button>

                  {editingService && (
                    <button
                      type="button"
                      className="dash-back-button"
                      onClick={() => {
                        setEditingService(null)
                        setServiceForm(EMPTY_SERVICE)
                      }}
                    >
                      Cancel editing
                    </button>
                  )}
                </form>

                <h2 style={{ marginTop: 30 }}>Your services</h2>

                {services.length === 0 && (
                  <p className="dash-description">
                    No services added yet.
                  </p>
                )}

                {services.map((item) => (
                  <div className="dash-panel" key={item.id}>
                    <strong>{item.icon} {item.title}</strong>
                    <p className="dash-description">{item.description}</p>
                    <p className="dash-description">
                      {item.is_visible ? 'Visible on card' : 'Hidden from card'}
                    </p>
                    <button
                      className="dash-back-button"
                      onClick={() => editService(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="dash-back-button"
                      onClick={() => deleteService(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </section>
            )}

            {activeTab === 'Projects' && (
              <section className="dash-panel">
                <p className="dash-panel-label">YOUR PORTFOLIO</p>
                <h2>Manage projects</h2>

                <form onSubmit={handleProjectSubmit}>
                  {renderField('Project title', projectForm.title, (value) =>
                    setProjectForm({ ...projectForm, title: value })
                  )}

                  <label className="dash-field">
                    Project description
                    <textarea
                      value={projectForm.description}
                      onChange={(event) =>
                        setProjectForm({
                          ...projectForm,
                          description: event.target.value,
                        })
                      }
                    />
                  </label>

                  {renderField('Project URL', projectForm.project_url, (value) =>
                    setProjectForm({ ...projectForm, project_url: value })
                  , 'url')}

                  <label className="dash-field">
                    Project image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setProjectImage(event.target.files?.[0] || null)
                      }
                    />
                  </label>

                  <label className="dash-field">
                    <span>
                      <input
                        type="checkbox"
                        checked={projectForm.is_featured}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            is_featured: event.target.checked,
                          })
                        }
                      />
                      {' '}Featured project
                    </span>
                  </label>

                  <label className="dash-field">
                    <span>
                      <input
                        type="checkbox"
                        checked={projectForm.is_visible}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            is_visible: event.target.checked,
                          })
                        }
                      />
                      {' '}Show this project on my public card
                    </span>
                  </label>

                  {renderField(
                    'Display order',
                    projectForm.display_order,
                    (value) =>
                      setProjectForm({
                        ...projectForm,
                        display_order: Number(value),
                      }),
                    'number'
                  )}

                  {renderMessage()}

                  <button className="dash-save" disabled={savingProject}>
                    {savingProject
                      ? 'Saving...'
                      : editingProject
                        ? 'Update project'
                        : 'Add project'}
                  </button>

                  {editingProject && (
                    <button
                      type="button"
                      className="dash-back-button"
                      onClick={() => {
                        setEditingProject(null)
                        setProjectForm(EMPTY_PROJECT)
                        setProjectImage(null)
                      }}
                    >
                      Cancel editing
                    </button>
                  )}
                </form>

                <h2 style={{ marginTop: 30 }}>Your projects</h2>

                {projects.length === 0 && (
                  <p className="dash-description">
                    No projects added yet.
                  </p>
                )}

                {projects.map((item) => (
                  <div className="dash-panel" key={item.id}>
                    <strong>{item.title}</strong>
                    <p className="dash-description">{item.description}</p>
                    <p className="dash-description">
                      {item.is_visible ? 'Visible on card' : 'Hidden from card'}
                    </p>

                    {item.project_url && (
                      <p className="dash-description">{item.project_url}</p>
                    )}

                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{
                          width: '100%',
                          maxWidth: 220,
                          borderRadius: 10,
                          margin: '10px 0',
                        }}
                      />
                    )}

                    <button
                      className="dash-back-button"
                      onClick={() => editProject(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="dash-back-button"
                      onClick={() => deleteProject(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </section>
            )}

            {activeTab === 'Appearance' && (
              <section className="dash-panel">
                <p className="dash-panel-label">MAKE IT YOURS</p>
                <h2>Profile appearance</h2>
                <p className="dash-description">
                  Customize the colors and visual settings of your digital card.
                </p>

                <label className="dash-field">
                  Theme mode
                  <select
                    value={theme.theme_mode}
                    onChange={(event) =>
                      updateTheme('theme_mode', event.target.value)
                    }
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="custom">Custom</option>
                  </select>
                </label>

                {[
                  ['primary_color', 'Primary color'],
                  ['secondary_color', 'Secondary color'],
                  ['background_color', 'Background color'],
                  ['text_color', 'Text color'],
                ].map(([field, label]) => (
                  <label className="dash-field" key={field}>
                    {label}
                    <input
                      type="color"
                      value={theme[field] || DEFAULT_THEME[field]}
                      onChange={(event) =>
                        updateTheme(field, event.target.value)
                      }
                    />
                  </label>
                ))}

                <label className="dash-field">
                  Font family
                  <select
                    value={theme.font_family}
                    onChange={(event) =>
                      updateTheme('font_family', event.target.value)
                    }
                  >
                    <option value="Inter">Inter</option>
                    <option value="DM Sans">DM Sans</option>
                    <option value="Manrope">Manrope</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Poppins">Poppins</option>
                  </select>
                </label>

                <label className="dash-field">
                  <span>
                    <input
                      type="checkbox"
                      checked={Boolean(theme.enable_animations)}
                      onChange={(event) =>
                        updateTheme('enable_animations', event.target.checked)
                      }
                    />
                    {' '}Enable animations
                  </span>
                </label>

                <label className="dash-field">
                  <span>
                    <input
                      type="checkbox"
                      checked={Boolean(theme.enable_3d_effects)}
                      onChange={(event) =>
                        updateTheme('enable_3d_effects', event.target.checked)
                      }
                    />
                    {' '}Enable 3D effects
                  </span>
                </label>

                {renderMessage()}

                <button
                  className="dash-save"
                  onClick={handleSaveTheme}
                  disabled={savingTheme}
                >
                  {savingTheme ? 'Saving...' : 'Save appearance settings'}
                </button>
              </section>
            )}
          </>
        )}

        <footer className="dash-footer">
          GENTAP · DIGITAL IDENTITY MANAGEMENT · 2026
        </footer>
      </main>
    </div>
  )
}

export default Dashboard
