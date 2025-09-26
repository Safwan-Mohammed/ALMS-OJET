define(['knockout', 'utils/authState', 'utils/api'], function(ko, authState, api) {
  function ALMViewModel() {
    var self = this;

    self.isAuthorized = ko.computed(() => !!authState.accessToken());

    self.executiveSummary = ko.observable({});
    self.durationAnalysis = ko.observable({});
    self.currencyAnalysis = ko.observable({});
    self.rateTypeAnalysis = ko.observable({});
    self.maturityAnalysis = ko.observable({});
    self.recommendations = ko.observableArray([]);
    self.generatedAt = ko.observable("");
    self.yieldEnvironment = ko.observable(0);

    self.durationChartData = ko.observableArray([]);
    self.rateTypeChartData = ko.observableArray([]);
    self.maturityTableData = ko.observableArray([]);

    self.fetchReport = async function() {
      try {
        const response = await api.fetch('/alm/report', {
          method: 'GET'
        });

        if (!response.ok) throw new Error("HTTP error " + response.status);

        const data = await response.json();

        self.executiveSummary(data?.executiveSummary || {});
        self.durationAnalysis(data?.durationAnalysis || {});
        self.currencyAnalysis(data?.currencyAnalysis || {});
        self.rateTypeAnalysis(data?.rateTypeAnalysis || {});
        self.maturityAnalysis(data?.maturityAnalysis || {});
        self.recommendations(data?.recommendations || []);
        self.yieldEnvironment(data?.yieldEnvironment || 0);

        self.durationChartData([
          { name: 'Assets', items: [data?.durationAnalysis.assetDuration || 0] },
          { name: 'Liabilities', items: [data?.durationAnalysis.liabilityDuration || 0] }
        ]);

        self.rateTypeChartData([
          { name: 'Fixed Assets', items: [data?.rateTypeAnalysis.fixedAssets || 0] },
          { name: 'Variable Assets', items: [data?.rateTypeAnalysis.variableAssets || 0] },
          { name: 'Fixed Liabilities', items: [data?.rateTypeAnalysis.fixedLiabilities || 0] },
          { name: 'Variable Liabilities', items: [data?.rateTypeAnalysis.variableLiabilities || 0] }
        ]);

        self.maturityTableData(Object.values(data?.maturityAnalysis.buckets || {}));

      } catch (err) {
        console.error('Error fetching ALM Report:', err);
      }
    };
  }

  return new ALMViewModel();
});