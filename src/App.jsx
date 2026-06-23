import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, LogOut, AlertCircle } from 'lucide-react';

const STORAGE_KEY = 'popx_user';

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email || !parsed.password) return null;
    return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

const Button = ({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  testId,
  type = 'button',
}) => (
  <button
    type={type}
    onClick={!disabled ? onClick : undefined}
    disabled={disabled}
    data-testid={testId}
    className={`btn btn-${variant} ${disabled ? 'btn-disabled' : ''}`}
  >
    {children}
  </button>
);

const FloatingInput = ({
  type = 'text',
  label,
  required = false,
  value,
  onChange,
  error,
  name,
  testId,
}) => (
  <div className="input-group">
    <input
      type={type}
      name={name}
      data-testid={testId || name}
      placeholder=" "
      value={value}
      onChange={onChange}
      className={`input-field ${error ? 'input-error' : ''}`}
    />
    <label className={`input-label ${error ? 'label-error' : ''}`}>
      {label} {required && <span className="required">*</span>}
    </label>
    {error && (
      <p className="field-error">
        <AlertCircle size={12} /> {error}
      </p>
    )}
  </div>
);

const Welcome = ({ navigate }) => (
  <div className="page welcome-page">
    <div className="page-bottom">
      <div className="intro-block">
        <h1 className="page-title">Welcome to PopX</h1>
        <p className="page-text">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit,
        </p>
      </div>

      <div className="button-stack">
        <Button onClick={() => navigate('register')} testId="welcome-register-btn">
          Create Account
        </Button>
        <Button
          onClick={() => navigate('login')}
          variant="secondary"
          testId="welcome-login-btn"
        >
          Already Registered? Login
        </Button>
      </div>
    </div>
  </div>
);

const Login = ({ navigate, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isFormValid = email.trim() !== '' && password.trim() !== '';

  const handleLogin = () => {
    const savedUser = getStoredUser();

    if (!savedUser) {
      setError('No account found. Please register first.');
      return;
    }

    const enteredEmail = email.trim().toLowerCase();
    const enteredPassword = password.trim();

    if (
      savedUser.email.toLowerCase() === enteredEmail &&
      savedUser.password === enteredPassword
    ) {
      onLogin(savedUser);
      navigate('profile');
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="page">
      <div className="topbar">
        <button className="icon-btn" onClick={() => navigate('welcome')} aria-label="Back">
          <ChevronLeft size={24} />
        </button>
      </div>

      <div className="page-content">
        <div className="intro-block">
          <h1 className="page-title narrow">Signin to your PopX account</h1>
          <p className="page-text narrow-text">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit,
          </p>
        </div>

        {error && (
          <div className="alert-box">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div>
          <FloatingInput
            testId="login-email"
            label="Email Address"
            type="email"
            name="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
          />
          <FloatingInput
            testId="login-password"
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
          />
        </div>

        <div className="mt-16">
          <Button
            testId="login-submit-btn"
            disabled={!isFormValid}
            onClick={handleLogin}
          >
            Login
          </Button>
        </div>
      </div>
    </div>
  );
};

const Register = ({ navigate, onRegister }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    company: '',
    agency: 'Yes',
  });

  const [errors, setErrors] = useState({});
  const [topError, setTopError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setTopError('');
  };

  const handleRegister = () => {
    const newErrors = {};
    const email = formData.email.trim().toLowerCase();
    const password = formData.password.trim();
    const existingUser = getStoredUser();

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email format is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    if (existingUser && existingUser.email.toLowerCase() === email) {
      setTopError('This email is already registered. Please login.');
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const finalData = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email,
      password,
      company: formData.company.trim(),
      agency: formData.agency,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(finalData));
    onRegister(finalData);
    navigate('profile');
  };

  return (
    <div className="page">
      <div className="topbar">
        <button className="icon-btn" onClick={() => navigate('welcome')} aria-label="Back">
          <ChevronLeft size={24} />
        </button>
      </div>

      <div className="page-content page-scroll hide-scrollbar">
        <div className="intro-block">
          <h1 className="page-title narrow">Create your PopX account</h1>
        </div>

        {topError && (
          <div className="alert-box">
            <AlertCircle size={16} /> {topError}
          </div>
        )}

        <div className="form-content">
          <FloatingInput
            label="Full Name"
            required
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />
          <FloatingInput
            label="Phone number"
            required
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
          />
          <FloatingInput
            label="Email address"
            required
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />
          <FloatingInput
            label="Password"
            required
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />
          <FloatingInput
            label="Company name"
            name="company"
            value={formData.company}
            onChange={handleChange}
          />

          <div className="radio-group">
            <p className="radio-title">
              Are you an Agency?<span className="required">*</span>
            </p>
            <div className="radio-options">
              <label className="radio-option">
                <input
                  type="radio"
                  name="agency"
                  value="Yes"
                  checked={formData.agency === 'Yes'}
                  onChange={handleChange}
                />
                <span>Yes</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="agency"
                  value="No"
                  checked={formData.agency === 'No'}
                  onChange={handleChange}
                />
                <span>No</span>
              </label>
            </div>
          </div>
        </div>

        <div className="form-footer">
          <Button testId="register-submit-btn" onClick={handleRegister}>
            Create Account
          </Button>
        </div>
      </div>
    </div>
  );
};

const Profile = ({ navigate, user, logoutUser }) => {
  if (!user) {
    return (
      <div className="page">
        <div className="page-content center-content">
          <p className="page-text">No user session found.</p>
          <Button onClick={() => navigate('welcome')}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page profile-page">
      <div className="header-bar">
        <h1 className="header-title">Account Settings</h1>
        <button
          data-testid="logout-btn"
          onClick={() => {
            logoutUser();
            navigate('welcome');
          }}
          className="logout-btn"
          aria-label="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>

      <div className="profile-content">
        <div className="profile-top">
          <div className="avatar-wrap">
            <img
              src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80"
              alt="Profile Avatar"
              className="avatar"
            />
            <button className="camera-btn" aria-label="Change avatar">
              <Camera size={12} className="camera-icon" />
            </button>
          </div>

          <div className="profile-meta">
            <h2 className="profile-name">{user.name}</h2>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        <div>
          <p className="profile-description">
            Lorem Ipsum Dolor Sit Amet, Consetetur Sadipscing Elitr, Sed Diam
            Nonumy Eirmod Tempor Invidunt Ut Labore Et Dolore Magna Aliquam Erat
            Voluptua.
          </p>
        </div>

        <div className="divider-dashed"></div>

        <div className="company-info">
          <span className="company-line">
            <strong>Company:</strong> {user.company || '-'}
          </span>
          <span className="company-line">
            <strong>Agency:</strong> {user.agency}
          </span>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('welcome');

  useEffect(() => {
    const savedUser = getStoredUser();
    if (savedUser) {
      setCurrentUser(savedUser);
      setCurrentPage('profile');
    }
  }, []);

  const loginUser = (user) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  };

  const logoutUser = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentUser(null);
    setCurrentPage('welcome');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'welcome':
        return <Welcome navigate={setCurrentPage} />;
      case 'login':
        return <Login navigate={setCurrentPage} onLogin={loginUser} />;
      case 'register':
        return <Register navigate={setCurrentPage} onRegister={loginUser} />;
      case 'profile':
        return (
          <Profile
            navigate={setCurrentPage}
            user={currentUser}
            logoutUser={logoutUser}
          />
        );
      default:
        return <Welcome navigate={setCurrentPage} />;
    }
  };

  return (
    <div className="app-shell">
      <div className="mobile-frame">{renderPage()}</div>
    </div>
  );
}