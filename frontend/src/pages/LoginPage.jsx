import { useState } from 'react'
import axios from 'axios'
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  Clock3,
  HeartPulse,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './LoginPage.css'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(
  /\/$/,
  '',
)

const features = [
  {
    icon: CalendarCheck2,
    title: 'Appointments made simple',
    description: 'Find a time that works and book in just a few clicks.',
  },
  {
    icon: Clock3,
    title: 'Your time matters',
    description: 'Clear availability means no queues and no double bookings.',
  },
  {
    icon: ShieldCheck,
    title: 'Care you can trust',
    description: 'Your health details stay private and protected.',
  },
]

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('login')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function selectTab(tab) {
    setActiveTab(tab)
    setError(null)
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess('')

    try {
      if (activeTab === 'register') {
        await axios.post(`${API_URL}/auth/register`, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        })
        setSuccess('Your account is ready. Sign in to book your first appointment.')
        setForm((current) => ({ ...current, name: '', phone: '', password: '' }))
        setActiveTab('login')
        return
      }

      const { data } = await axios.post(`${API_URL}/auth/login`, {
        email: form.email,
        password: form.password,
      })
      const { token: authToken, user } = data.data
      login(authToken, user)
      navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true })
    } catch (requestError) {
      const responseData = requestError.response?.data
      setError({
        message: responseData?.message || 'Something went wrong. Please try again.',
        details: Array.isArray(responseData?.errors) ? responseData.errors : [],
      })
    } finally {
      setLoading(false)
    }
  }

  const isRegister = activeTab === 'register'

  return (
    <main className="login-page">
      <section className="login-story" aria-label="About MediSlot">
        <div className="story-glow story-glow-one" />
        <div className="story-glow story-glow-two" />
        <div className="story-content">
          <Link className="login-brand" to="/" aria-label="MediSlot home">
            <span className="login-brand-mark">
              <Stethoscope size={25} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span>MediSlot</span>
          </Link>

          <div className="story-message">
            <span className="story-eyebrow">
              <HeartPulse size={15} aria-hidden="true" />
              HEALTHCARE, ON YOUR SCHEDULE
            </span>
            <h1>Better care starts with a little less waiting.</h1>
            <p className="story-tagline">
              Book your doctor in seconds. No queues, no double bookings.
            </p>
          </div>

          <ul className="story-features">
            {features.map(({ icon: Icon, title, description }) => (
              <li className="story-feature" key={title}>
                <span className="feature-icon">
                  <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </span>
              </li>
            ))}
          </ul>

          <p className="story-footer">
            Thoughtful care, made easier <span aria-hidden="true">·</span> Wherever you are
          </p>
        </div>
      </section>

      <section className="login-panel" aria-label="Sign in or create an account">
        <div className="login-card">
          <div className="mobile-login-brand">
            <span className="login-brand-mark">
              <Stethoscope size={23} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span>MediSlot</span>
          </div>

          <div className="login-heading">
            <span className="heading-kicker">WELCOME TO MEDISLOT</span>
            <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
            <p>
              {isRegister
                ? 'A better way to manage your healthcare starts here.'
                : 'Sign in to find the care you need, when you need it.'}
            </p>
          </div>

          <div className="login-tabs" role="tablist" aria-label="Account options">
            <button
              id="login-tab"
              className={`login-tab${!isRegister ? ' is-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={!isRegister}
              aria-controls="login-form-panel"
              onClick={() => selectTab('login')}
            >
              Login
            </button>
            <button
              id="register-tab"
              className={`login-tab${isRegister ? ' is-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={isRegister}
              aria-controls="login-form-panel"
              onClick={() => selectTab('register')}
            >
              Register <span className="tab-patient-label">(patient)</span>
            </button>
          </div>

          <div
            id="login-form-panel"
            className="login-form-panel"
            role="tabpanel"
            aria-labelledby={isRegister ? 'register-tab' : 'login-tab'}
          >
            {success && (
              <div className="alert-success login-alert" role="status">
                <Check size={17} aria-hidden="true" />
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div className="alert-error login-alert" role="alert">
                <div>{error.message}</div>
                {error.details.length > 0 && (
                  <ul className="login-error-list">
                    {error.details.map((detail, index) => (
                      <li key={`${detail}-${index}`}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <label className="login-field">
                  <span className="label">Full name</span>
                  <span className="login-input-wrap">
                    <UserRound size={18} aria-hidden="true" />
                    <input
                      className="input"
                      type="text"
                      name="name"
                      placeholder="Your full name"
                      autoComplete="name"
                      value={form.name}
                      onChange={updateField}
                      required
                    />
                  </span>
                </label>
              )}

              <label className="login-field">
                <span className="label">Email address</span>
                <span className="login-input-wrap">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    className="input"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={updateField}
                    required
                  />
                </span>
              </label>

              {isRegister && (
                <label className="login-field">
                  <span className="label">Phone number</span>
                  <span className="login-input-wrap">
                    <Phone size={18} aria-hidden="true" />
                    <input
                      className="input"
                      type="tel"
                      name="phone"
                      placeholder="Your phone number"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={updateField}
                      required
                    />
                  </span>
                </label>
              )}

              <label className="login-field">
                <span className="label">Password</span>
                <span className="login-input-wrap">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    className="input"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={form.password}
                    onChange={updateField}
                    required
                    minLength={isRegister ? 8 : undefined}
                  />
                </span>
              </label>

              <button className="btn btn-primary login-submit" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    {isRegister ? 'Creating account...' : 'Signing in...'}
                  </>
                ) : (
                  <>
                    {isRegister ? 'Create account' : 'Sign in'}
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {!isRegister && (
              <div className="demo-credentials">
                <strong>Try a demo account</strong>
                <p>
                  <span>Patient</span> patient@medislot.com
                </p>
                <p>
                  <span>Doctor</span> doctor@medislot.com
                </p>
                <p>
                  <span>Password</span> Pass@123
                </p>
              </div>
            )}
          </div>

          <p className="login-privacy">
            <ShieldCheck size={15} aria-hidden="true" />
            Your information is private and secure
          </p>
        </div>
      </section>
    </main>
  )
}
