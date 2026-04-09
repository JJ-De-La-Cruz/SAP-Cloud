sap.ui.define(
    ["sap/ui/core/UIComponent", "sap/ui/Device", "sap/ui/model/json/JSONModel"],
    function (UIComponent, Device, JSONModel) {
        "use strict";

        return UIComponent.extend("sap.capire.bookshop.admin.Component", {
            metadata: {
                manifest: "json",
            },

            init: function () {
                // call the init function of the parent
                UIComponent.prototype.init.apply(this, arguments);

                // set device model
                var oDeviceModel = new JSONModel(Device);
                oDeviceModel.setDefaultBindingMode("OneWay");
                this.setModel(oDeviceModel, "device");

                // create the views based on the url/hash
                this.getRouter().initialize();
            },

            createContent: function () {
                // Create a view to serve as the main view
                var oView = sap.ui.view({
                    type: sap.ui.core.mvc.ViewType.XML,
                    viewName: "sap.capire.bookshop.admin.view.App",
                });

                return oView;
            },
        });
    }
);
