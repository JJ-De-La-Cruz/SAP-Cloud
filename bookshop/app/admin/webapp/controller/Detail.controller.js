sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Label",
    "sap/m/Input",
    "sap/ui/layout/form/SimpleForm",
    "sap/m/library",
  ],
  function (
    Controller,
    History,
    MessageToast,
    MessageBox,
    JSONModel,
    Dialog,
    Button,
    Label,
    Input,
    SimpleForm,
    mLibrary
  ) {
    "use strict";

    var DialogType = mLibrary.DialogType;
    var ButtonType = mLibrary.ButtonType;

    return Controller.extend("sap.capire.bookshop.admin.controller.Detail", {
      onInit: function () {
        var oRouter = this.getOwnerComponent().getRouter();
        oRouter
          .getRoute("detail")
          .attachPatternMatched(this._onObjectMatched, this);

        this._initializeStyles();
      },

      _initializeStyles: function () {
        var styleElement = document.createElement("style");
        styleElement.textContent = `
              .warningStockText { color: #d0021b; font-weight: bold; }
          `;
        document.head.appendChild(styleElement);
      },

      _onObjectMatched: function (oEvent) {
        var sBookId = oEvent.getParameter("arguments").key;

        this.getView().bindElement({
          path: `/Books(${sBookId})`,
          events: {
            dataRequested: () => {
              this.getView().setBusy(true);
            },
            dataReceived: (oData) => {
              this.getView().setBusy(false);
              if (oData.getParameter("error")) {
                MessageBox.error("No se pudo cargar el libro", {
                  onClose: () => this.onNavBack(),
                });
              }
            },
          },
        });
      },

      onNavBack: function () {
        var oHistory = History.getInstance();
        var sPreviousHash = oHistory.getPreviousHash();

        if (sPreviousHash !== undefined) {
          window.history.go(-1);
        } else {
          this.getOwnerComponent().getRouter().navTo("list", {}, true);
        }
      },

      onShowAuthorDetails: function () {
        var oContext = this.getView().getBindingContext();
        var oAuthor = oContext.getProperty("author");

        var oDialog = new Dialog({
          title: "Detalles del Autor",
          type: DialogType.Information,
          content: [
            new SimpleForm({
              layout: "ResponsiveGridLayout",
              content: [
                new Label({ text: "Nombre" }),
                new Label({ text: oAuthor.name }),
                new Label({ text: "Biografía" }),
                new Label({ text: oAuthor.bio || "No disponible" }),
              ],
            }),
          ],
          beginButton: new Button({
            text: "Cerrar",
            type: ButtonType.Emphasized,
            press: function () {
              oDialog.close();
            },
          }),
          afterClose: function () {
            oDialog.destroy();
          },
        });

        this.getView().addDependent(oDialog);
        oDialog.open();
      },

      onManageStock: function () {
        var oContext = this.getView().getBindingContext();
        var oBook = oContext.getObject();

        var oDialog = new Dialog({
          title: "Gestionar Stock",
          type: DialogType.Standard,
          content: [
            new SimpleForm({
              layout: "ResponsiveGridLayout",
              content: [
                new Label({ text: "Stock Actual" }),
                new Label({ text: oBook.stock }),
                new Label({ text: "Ajustar Stock" }),
                new Input({
                  type: "Number",
                  value: 0,
                  id: "stockAdjustmentInput",
                }),
              ],
            }),
          ],
          beginButton: new Button({
            text: "Guardar",
            type: ButtonType.Emphasized,
            press: () => {
              var oInput = this.getView().byId("stockAdjustmentInput");
              var iAdjustment = parseInt(oInput.getValue(), 10);

              if (isNaN(iAdjustment)) {
                MessageBox.error("Por favor, ingrese un número válido");
                return;
              }

              this._updateStock(oBook.ID, iAdjustment);
              oDialog.close();
            },
          }),
          endButton: new Button({
            text: "Cancelar",
            type: ButtonType.Reject,
            press: function () {
              oDialog.close();
            },
          }),
          afterClose: function () {
            oDialog.destroy();
          },
        });

        this.getView().addDependent(oDialog);
        oDialog.open();
      },

      _updateStock: function (sBookId, iAdjustment) {
        var oModel = this.getView().getModel();
        var oFunction = oModel.bindContext("/adjustBookStock(...)");
        oFunction.setParameter("book_id", sBookId);
        oFunction.setParameter("adjustment", iAdjustment);

        oFunction
          .execute()
          .then(() => {
            MessageToast.show(`Stock ajustado: ${iAdjustment}`);
            this.getView().getModel().refresh();
          })
          .catch((oError) => {
            MessageBox.error("Error al ajustar el stock: " + oError.message);
          });
      },

      onEdit: function () {
        if (!this._oEditDialog) {
          this._oEditDialog = sap.ui.xmlfragment(
            "sap.capire.bookshop.admin.fragment.EditBookDialog",
            this
          );
          this.getView().addDependent(this._oEditDialog);
        }

        var oContext = this.getView().getBindingContext();
        var oBook = oContext.getObject();

        var oModel = new JSONModel(oBook);
        this._oEditDialog.setModel(oModel, "editBook");
        this._oEditDialog.open();
      },

      onEditBookConfirm: function () {
        var oModel = this.getView().getModel();
        var oBook = this._oEditDialog.getModel("editBook").getData();

        if (!this._validateBookInput(oBook)) {
          return;
        }

        var oFunction = oModel.bindContext("/updateBook(...)");
        oFunction.setParameter("book_id", oBook.ID);
        oFunction.setParameter("title", oBook.title);
        oFunction.setParameter("descr", oBook.descr);
        oFunction.setParameter("author_id", oBook.author_ID);
        oFunction.setParameter("genre_id", oBook.genre_ID);
        oFunction.setParameter("stock", oBook.stock);
        oFunction.setParameter("price", oBook.price);
        oFunction.setParameter("currency_code", oBook.currency_code);

        oFunction
          .execute()
          .then(() => {
            MessageToast.show("Libro actualizado con éxito");
            this._oEditDialog.close();
            this.getView().getModel().refresh();
          })
          .catch((oError) => {
            MessageBox.error("Error al actualizar el libro: " + oError.message);
          });
      },

      _validateBookInput: function (oBook) {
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

      onEditBookCancel: function () {
        this._oEditDialog.close();
      },

      onDelete: function () {
        var oContext = this.getView().getBindingContext();
        var oBook = oContext.getObject();

        MessageBox.confirm("¿Está seguro de que desea eliminar este libro?", {
          title: "Confirmar eliminación",
          onClose: (oAction) => {
            if (oAction === MessageBox.Action.OK) {
              this._deleteBook(oBook.ID);
            }
          },
        });
      },

      _deleteBook: function (sBookId) {
        var oModel = this.getView().getModel();
        var oFunction = oModel.bindContext("/deleteBook(...)");
        oFunction.setParameter("book_id", sBookId);

        oFunction
          .execute()
          .then(() => {
            MessageToast.show("Libro eliminado con éxito");
            this.onNavBack();
          })
          .catch((oError) => {
            MessageBox.error("Error al eliminar el libro: " + oError.message);
          });
      },

      onStockInputChange: function (oEvent) {
        var oInput = oEvent.getSource();
        var sValue = oInput.getValue();
        var nValue = parseFloat(sValue);

        if (isNaN(nValue) || nValue < 0) {
          oInput.setValueState("Error");
        } else {
          oInput.setValueState("None");
        }
      },

      onPriceInputChange: function (oEvent) {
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
      },
    });
  }
);
