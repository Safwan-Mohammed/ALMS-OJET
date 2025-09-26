define(['knockout', 'ojs/ojcore', 'utils/authState'], function (ko, oj, authState) {
  function LoginViewModel() {
    const self = this;

    // Observables for form fields
    self.email = ko.observable('');
    self.password = ko.observable('');

    // Validation error observables
    self.emailError = ko.observable('');
    self.passwordError = ko.observable('');
    self.loginError = ko.observable('');

    // Validation logic
    self.validateEmail = function () {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!self.email()) {
        self.emailError('Email is required');
      } else if (!emailRegex.test(self.email().trim())) {
        self.emailError('Invalid email format');
      } else {
        self.emailError('');
      }
    };

    self.validatePassword = function () {
      if (!self.password()) {
        self.passwordError('Password is required');
      } else if (self.password().length < 8) {
        self.passwordError('Password must be at least 8 characters');
      } else {
        self.passwordError('');
      }
    };

    // Computed to enable the Login button
    self.formValid = ko.computed(function () {
      return (
        self.email() &&
        self.password() &&
        !self.emailError() &&
        !self.passwordError()
      );
    });

    // Handle login button click
    self.handleLogin = function () {
      // Validate again before submit
      self.validateEmail();
      self.validatePassword();

      if (!self.formValid()) return;

      const payload = {
        email: self.email(),
        password: self.password()
      };

      fetch('http://localhost:9091/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include' // include cookie if backend sets it
      })
      .then(async (response) => {
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.message || 'Login failed');
        }
        return response.json();
      })
      .then((data) => {
        // data should contain { accessToken, email }
        authState.setAuth(data.accessToken, data.email);

        // ✅ Access the actual values with ()
        console.log('Logged in. Token:', authState.accessToken());
        console.log('User email:', authState.email());

        alert('Login successful!');
        self.email('');
        self.password('');
        self.emailError('');
        self.passwordError('');
        self.loginError('');
        window.location.hash = '#/dashboard';
      })
      .catch((err) => {
        self.loginError(err.message || 'Login failed');
      });
    };
  }

  return new LoginViewModel();
});
