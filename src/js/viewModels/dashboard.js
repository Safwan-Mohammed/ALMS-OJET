define(['knockout', 'utils/authState'], function (ko, authState) {
  function DashboardViewModel() {
    const self = this;

    // Computed observable to check login state
    self.isAuthorized = ko.computed(() => !!authState.accessToken());

    // Optional: display user email if logged in
    self.userEmail = ko.computed(() => authState.email());

    // Any dashboard-specific logic can go here
  }

  return new DashboardViewModel();
});
