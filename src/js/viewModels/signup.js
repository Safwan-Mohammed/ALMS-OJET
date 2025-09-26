define(['knockout', 'ojs/ojcore', 'utils/authState'], function (ko, oj, authState) {
  function SignupViewModel() {
    const self = this;

    // Observables
    self.name = ko.observable('');
    self.email = ko.observable('');
    self.password = ko.observable('');
    self.contact = ko.observable('');
    self.role = "ROLE_ADMIN";

    // Error observables
    self.nameError = ko.observable('');
    self.emailError = ko.observable('');
    self.passwordError = ko.observable('');
    self.contactError = ko.observable('');
    self.signupError = ko.observable('');

    // Validation methods (same as before)
    self.validateName = function () { /* ... */ };
    self.validateEmail = function () { /* ... */ };
    self.validatePassword = function () { /* ... */ };
    self.validateContact = function () { /* ... */ };

    // Computed for enabling the Sign Up button
    self.formValid = ko.computed(function () {
      return (
        self.name() &&
        self.email() &&
        self.password() &&
        self.contact() &&
        !self.nameError() &&
        !self.emailError() &&
        !self.passwordError() &&
        !self.contactError()
      );
    });

    // Handle Sign Up
    self.handleSignup = function () {
      self.validateName();
      self.validateEmail();
      self.validatePassword();
      self.validateContact();

      if (!self.formValid()) return;

      // Prepare request body
      const payload = {
        name: self.name(),
        email: self.email(),
        password: self.password(),
        contact: self.contact(),
        role: self.role
      };

      // Make REST call
      fetch('http://localhost:9091/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        credentials: 'include' // to include cookies in response
      })
      .then(async (response) => {
        if (!response.ok) {
          const error = await response.json();
          alert(error.message || 'Signup failed');
        }
        return response.json();
      })
      .then((data) => {
        // Expected data: { accessToken, email } (cookie handled automatically)
        authState.setAuth(data.accessToken, data.email);
        oj.Logger.info('Signup success, auth stored globally', data);
        alert('Signup successful! You are now logged in.');
        self.name('');
        self.email('');
        self.password('');
        self.contact('');
        self.nameError('');
        self.emailError('');
        self.passwordError('');
        self.contactError('');
        self.signupError('');
        console.log(authState.accessToken())
        console.log(authState.email())    
        // Optional: navigate to dashboard
        window.location.hash = '#/dashboard';
      })
      .catch((err) => {
        self.signupError(err.message || 'Signup failed');
      });
    };
  }

  return new SignupViewModel();
});
