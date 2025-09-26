define([
  "knockout",
  "ojs/ojcontext",
  "ojs/ojmodule-element-utils",
  "ojs/ojresponsiveutils",
  "ojs/ojresponsiveknockoututils",
  "ojs/ojcorerouter",
  "ojs/ojmodulerouter-adapter",
  "ojs/ojknockoutrouteradapter",
  "ojs/ojurlparamadapter",
  "ojs/ojarraydataprovider",
  "ojs/ojknockouttemplateutils",
  "ojs/ojmodule-element",
  "ojs/ojknockout",
  "utils/authState",
], function (
  ko,
  Context,
  moduleUtils,
  ResponsiveUtils,
  ResponsiveKnockoutUtils,
  CoreRouter,
  ModuleRouterAdapter,
  KnockoutRouterAdapter,
  UrlParamAdapter,
  ArrayDataProvider,
  KnockoutTemplateUtils,
  _, // Placeholder for ojs/ojmodule-element (not used directly)
  authState // Bind the returned authState object from utils/auth
) {
  function ControllerViewModel() {
    var self = this;
    this.KnockoutTemplateUtils = KnockoutTemplateUtils;

    // Accessibility announcements
    this.manner = ko.observable("polite");
    this.message = ko.observable();
    document
      .getElementById("globalBody")
      .addEventListener("announce", (event) => {
        this.message(event.detail.message);
        this.manner(event.detail.manner);
      });

    // Responsive layout
    const smQuery = ResponsiveUtils.getFrameworkQuery(
      ResponsiveUtils.FRAMEWORK_QUERY_KEY.SM_ONLY
    );
    this.smScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(smQuery);

    // Routing
    const navData = [
      { path: "", redirect: "login" },
      {
        path: "login",
        detail: { label: "Login", iconClass: "oj-ux-ico-lock" },
        protected: false,
      },
      {
        path: "signup",
        detail: { label: "Sign Up", iconClass: "oj-ux-ico-add" },
        protected: false,
      },
      {
        path: "dashboard",
        detail: { label: "Dashboard", iconClass: "oj-ux-ico-bar-chart" },
      },
      { path: "almsController", detail: { label: "Reports" } },
      { path: "addAsset", detail: {label: "Add Asset"}},
      { path: "addLiability", detail: {label: "Add Liability"}}
    ];

    const router = new CoreRouter(navData, {
      urlAdapter: new UrlParamAdapter(),
    });
    router.sync();

    this.moduleAdapter = new ModuleRouterAdapter(router);
    this.selection = new KnockoutRouterAdapter(router);

    // Provide nav menu items except signup
    this.navDataProvider = new ArrayDataProvider(
      navData.filter((r) => r.path && r.path !== "signup"),
      { keyAttributes: "path" }
    );

    // Application branding
    this.appName = ko.observable("Asset Liability Management System");

    // Initialize auth observables (will be updated if dynamic loading is needed)
    this.isLoggedIn = ko.computed(() => {
      const loggedIn = authState ? !!authState.accessToken() : false;
      console.log("isLoggedIn computed:", loggedIn); // Debug
      return loggedIn;
    });

    this.logout = () => {
      console.log("Logout clicked"); // Debug
      if (authState) {
        authState.clearAuth();
      }
      this.selection.path("login");
    };

    // Function to setup auth integration
    function setupAuthIntegration(authModule) {
      if (authModule && typeof authModule.accessToken === "function") {
        self.isLoggedIn = ko.computed(() => !!authModule.accessToken());
      } else {
        console.error("authModule.accessToken is not a function");
      }

      if (authModule && typeof authModule.email === "function") {
        self.userEmail = ko.computed(() => authModule.email());
      } else {
        console.error("authModule.email is not a function");
      }

      if (authModule && typeof authModule.clearAuth === "function") {
        self.logout = () => {
          authModule.clearAuth();
          self.selection.path("login");
        };
      } else {
        console.error("authModule.clearAuth is not a function");
      }
    }

    if (!authState) {
      require(["./utils/auth"], function (dynamicAuthState) {
        console.log("Dynamic auth load successful:", dynamicAuthState);
        setupAuthIntegration(dynamicAuthState);
      }, function (err) {
        console.error("Dynamic auth load also failed:", err);
        console.log("Using fallback auth behavior");
      });
    } else {
      console.log("authState loaded successfully from define array");
      setupAuthIntegration(authState);
    }

    // Footer
    this.footerLinks = [
      {
        name: "About Oracle",
        linkId: "aboutOracle",
        linkTarget: "http://www.oracle.com/us/corporate/index.html#menu-about",
      },
      {
        name: "Contact Us",
        id: "contactUs",
        linkTarget: "http://www.oracle.com/us/corporate/contact/index.html",
      },
      {
        name: "Legal Notices",
        id: "legalNotices",
        linkTarget: "http://www.oracle.com/us/legal/index.html",
      },
      {
        name: "Terms Of Use",
        id: "termsOfUse",
        linkTarget: "http://www.oracle.com/us/legal/terms/index.html",
      },
      {
        name: "Your Privacy Rights",
        id: "yourPrivacyRights",
        linkTarget: "http://www.oracle.com/us/legal/privacy/index.html",
      },
    ];
  }

  Context.getPageContext().getBusyContext().applicationBootstrapComplete();
  return new ControllerViewModel();
});
