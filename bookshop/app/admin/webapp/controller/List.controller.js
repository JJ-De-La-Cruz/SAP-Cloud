sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (
    Controller, 
    UIComponent, 
    MessageToast, 
    MessageBox, 
    JSONModel,
    Filter,
    FilterOperator
) {
    "use strict";

    return Controller.extend("sap.capire.bookshop.admin.controller.List", {
        onInit: function () {
            // Initialize any list-specific configurations
            this._initializeStyles();
        },

        _initializeStyles: function() {
            // Add custom styles for low stock warning
            var styleElement = document.createElement('style');
            styleElement.textContent = `
                .warningStockText { color: #d0021b; font-weight: bold; }
            `;
            document.head.appendChild(styleElement);
        },

        onSearch: function(oEvent) {
            var sQuery = oEvent.getParameter("query");
            var oTable = this.getView().byId("booksTable");
            var oBinding = oTable.getBinding("items");

            if (sQuery) {
                var aFilters = [
                    new Filter("title", FilterOperator.Contains, sQuery),
                    new Filter("author/name", FilterOperator.Contains, sQuery)
                ];

                var oCompositeFilter = new Filter({
                    filters: aFilters,
                    and: false
                });

                oBinding.filter(oCompositeFilter);
            } else {
                oBinding.filter([]);
            }
        },

        onRefresh: function() {
            var oTable = this.getView().byId("booksTable");
            oTable.getBinding("items").refresh();
            MessageToast.show("Lista de libros actualizada");
        },

        onItemPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext();
            var sBookId = oContext.getProperty("ID");

            this.getOwnerComponent().getRouter().navTo(
                "detail",
                { key: sBookId },
                false
            );
        },

        onAdd: function () {
            if (!this._oCreateDialog) {
                this._oCreateDialog = sap.ui.xmlfragment(
                    "sap.capire.bookshop.admin.fragment.CreateBookDialog",
                    this
                );
                this.getView().addDependent(this._oCreateDialog);
            }

            var oModel = new JSONModel({
                title: "",
                descr: "",
                author_id: null,
                genre_id: null,
                stock: 0,
                price: 0,
                currency_code: "EUR"
            });

            this._oCreateDialog.setModel(oModel, "newBook");
            this._oCreateDialog.open();
        },

        onCreateBookConfirm: function () {
            var oModel = this.getView().getModel();
            var oNewBook = this._oCreateDialog.getModel("newBook").getData();

            if (!this._validateBookInput(oNewBook)) {
                return;
            }

            var oFunction = oModel.bindContext("/createBook(...)");
            oFunction.setParameter("title", oNewBook.title);
            oFunction.setParameter("descr", oNewBook.descr);
            oFunction.setParameter("author_id", oNewBook.author_id);
            oFunction.setParameter("genre_id", oNewBook.genre_id);
            oFunction.setParameter("stock", oNewBook.stock);
            oFunction.setParameter("price", oNewBook.price);
            oFunction.setParameter("currency_code", oNewBook.currency_code);

            oFunction
                .execute()
                .then(() => {
                    MessageToast.show("Libro creado con éxito");
                    this.getView().getModel().refresh();
                    this._oCreateDialog.close();
                })
                .catch((oError) => {
                    MessageBox.error("Error al crear el libro: " + oError.message);
                });
        },

        _validateBookInput: function(oBook) {
            var bValid = true;
            var sErrorMessage = "Por favor, corrija los siguientes errores:\n";

            if (!oBook.title || oBook.title.trim() === "") {
                sErrorMessage += "- El título es obligatorio\n";
                bValid = false;
            }

            if (oBook.stock < 0) {
                sErrorMessage += "- El stock no puede ser negativo\n";
                bValid = false;
            }

            if (oBook.price < 0) {
                sErrorMessage += "- El precio no puede ser negativo\n";
                bValid = false;
            }

            if (!bValid) {
                MessageBox.error(sErrorMessage);
            }

            return bValid;
        },

        onCreateBookCancel: function () {
            this._oCreateDialog.close();
        },

        onEdit: function(oEvent) {
            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sBookId = oContext.getProperty("ID");

            this.getOwnerComponent().getRouter().navTo(
                "edit",
                { key: sBookId },
                false
            );
        },

        onDelete: function(oEvent) {
            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sBookId = oContext.getProperty("ID");

            MessageBox.confirm(
                "¿Está seguro de que desea eliminar este libro?", 
                {
                    title: "Confirmar eliminación",
                    onClose: (oAction) => {
                        if (oAction === MessageBox.Action.OK) {
                            this._deleteBook(sBookId);
                        }
                    }
                }
            );
        },

        _deleteBook: function(sBookId) {
            var oModel = this.getView().getModel();
            var oFunction = oModel.bindContext("/deleteBook(...)");
            oFunction.setParameter("ID", sBookId);

            oFunction
                .execute()
                .then(() => {
                    MessageToast.show("Libro eliminado con éxito");
                    this.getView().getModel().refresh();
                })
                .catch((oError) => {
                    MessageBox.error("Error al eliminar el libro: " + oError.message);
                });
        },

        onStockInputChange: function(oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();
            var nValue = parseFloat(sValue);
            
            if (isNaN(nValue) || nValue < 0) {
                oInput.setValueState("Error");
            } else {
                oInput.setValueState("None");
            }
        },
        
        onPriceInputChange: function(oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();
            var nValue = parseFloat(sValue);
            
            if (isNaN(nValue) || nValue < 0) {
                oInput.setValueState("Error");
            } else {
                // Redondear a 2 decimales
                var formattedValue = nValue.toFixed(2);
                oInput.setValue(formattedValue);
                oInput.setValueState("None");
            }
        }
    });
});