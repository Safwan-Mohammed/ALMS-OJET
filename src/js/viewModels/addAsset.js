define([
  'ojs/ojcore',
  'knockout',
  'jquery',
  'ojs/ojarraydataprovider',
  'ojs/ojtable',
  'ojs/ojbutton',
  'ojs/ojformlayout',
  'ojs/ojinputtext',
  'ojs/ojinputnumber',
  'ojs/ojdatetimepicker',
  'ojs/ojswitch',
  'utils/authState',
  'utils/api'
], function (
  oj,
  ko,
  $,
  ArrayDataProvider,
  ojTable,
  ojButton,
  ojFormLayout,
  ojInputText,
  ojInputNumber,
  ojDateTimePicker,
  ojSwitch,
  authState,
  api
) {

  function AssetViewModel() {
    var self = this;

    self.isAuthorized = ko.computed(() => !!authState.accessToken());

    self.assetId = ko.observable("");
    self.assetName = ko.observable("");
    self.principalAmount = ko.observable(0);
    self.interestRate = ko.observable(0);
    self.maturityDate = ko.observable("");
    self.currency = ko.observable("USD");
    self.isFixedRate = ko.observable(true);
    self.type = ko.observable("");
    self.formMode = ko.observable("Add Asset");
    self.message = ko.observable("");

    self.assets = ko.observableArray([]);
    self.assetDataProvider = new ArrayDataProvider(self.assets, { keyAttributes: "id" });

    // ---- API Calls through utils/api -----------------

    self.loadAssets = async function () {
      console.log("[loadAssets] called");
      if (!self.isAuthorized()) {
        console.warn("[loadAssets] Not authorized");
        self.message("You are not authorized. Please log in.");
        self.assets([]);
        return;
      }
      try {
        const response = await api.fetch('/assets/get-all', { method: "GET" });
        console.log("[loadAssets] Raw fetch response:", response);

        // If api.fetch returns a Response object, parse it
        const data = await response.json()
        console.log("[loadAssets] Parsed data:", data);

        self.assets(data);
        console.log("[loadAssets] assets observable updated:", self.assets());
      } catch (err) {
        console.error("[loadAssets] Error:", err);
        self.message("Error fetching assets.");
      }
    };

    self.saveAsset = async function () {
      console.log("[saveAsset] called, mode:", self.formMode());
      if (!self.isAuthorized()) {
        console.warn("[saveAsset] Not authorized");
        self.message("You are not authorized to modify assets.");
        return;
      }

      const payload = {
        name: self.assetName(),
        principalAmount: self.principalAmount(),
        interestRate: self.interestRate(),
        maturityDate: self.maturityDate(),
        currency: self.currency(),
        isFixedRate: self.isFixedRate() ? 1 : 0,
        type: self.type()
      };
      console.log("[saveAsset] Payload:", payload);

      try {
        if (self.formMode() === "Add Asset") {
          const resp = await api.fetch('/assets/add', {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: { 'Content-Type': 'application/json' }
          });
          console.log("[saveAsset] Add response:", resp);
          self.message("Asset added successfully!");
        } else {
          const resp = await api.fetch(`/assets/${self.id()}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
            headers: { 'Content-Type': 'application/json' }
          });
          console.log("[saveAsset] Update response:", resp);
          self.message("Asset updated successfully!");
        }
        self.loadAssets();
        self.cancelForm();
      } catch (err) {
        console.error("[saveAsset] Error:", err);
        self.message("Error saving asset.");
      }
    };

    self.deleteAsset = async function (id) {
      console.log("[deleteAsset] called with id:", id);
      if (!self.isAuthorized()) {
        console.warn("[deleteAsset] Not authorized");
        self.message("You are not authorized to delete assets.");
        return;
      }
      try {
        const resp = await api.fetch(`/assets/${id}`, { method: 'DELETE' });
        console.log("[deleteAsset] Delete response:", resp);
        self.message("✅ Asset deleted successfully!");
        self.loadAssets();
      } catch (err) {
        console.error("[deleteAsset] Error:", err);
        self.message("Error deleting asset.");
      }
    };

    // ---- UI Helpers ----------------------------------

    self.actionRenderer = function (context) {
      let id = context.row.id;
      return `
        <oj-button on-oj-action="[[function(){ $parent.editAsset('${id}') }]]">Update</oj-button>
        <oj-button chroming="danger" on-oj-action="[[function(){ $parent.deleteAsset('${id}') }]]">Delete</oj-button>
      `;
    };

    self.showAddForm = function () {
      console.log("[showAddForm] Displaying form");
      self.clearForm();
      self.formMode("Add Asset");
      document.getElementById("assetForm").style.display = "block";
    };

    self.editAsset = function (id) {
      console.log("[editAsset] called with id:", id);
      let asset = self.assets().find(a => a.id === id);
      console.log("[editAsset] Found asset:", asset);
      if (!asset) return;
      self.assetId(asset.id);
      self.assetName(asset.name);
      self.principalAmount(asset.principal_amount);
      self.interestRate(asset.interest_rate);
      self.maturityDate(asset.maturity_date);
      self.currency(asset.currency);
      self.isFixedRate(asset.is_fixed_rate === 1);
      self.type(asset.type);
      self.formMode("Update Asset");
      document.getElementById("assetForm").style.display = "block";
    };

    self.cancelForm = function () {
      console.log("[cancelForm] Hiding form");
      document.getElementById("assetForm").style.display = "none";
      self.clearForm();
    };

    self.clearForm = function () {
      console.log("[clearForm] Resetting fields");
      self.assetId("");
      self.assetName("");
      self.principalAmount(0);
      self.interestRate(0);
      self.maturityDate("");
      self.currency("USD");
      self.isFixedRate(true);
      self.type("");
    };

    // Initial fetch if already logged in, and react to login/logout
    if (self.isAuthorized()) {
      console.log("[init] User already authorized, loading assets");
      self.loadAssets();
    }
    self.isAuthorized.subscribe(val => {
      console.log("[isAuthorized] changed to:", val);
      if (val) self.loadAssets();
      else self.assets([]);
    });
  }

  return new AssetViewModel();
});
