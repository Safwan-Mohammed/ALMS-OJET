// src/js/utils/auth.js
define(['knockout'], function(ko) {

  const authState = {
    accessToken: ko.observable(null),
    email: ko.observable(null),
    setAuth: function(token, email) {
      this.accessToken(token);
      this.email(email);
    },
    clearAuth: function() {
      this.accessToken(null);
      this.email(null);
    }
  };

  // Add computed after the object is defined
  authState.isLoggedIn = ko.computed(function() {
    return !!authState.accessToken();
  });

  return authState;
});
