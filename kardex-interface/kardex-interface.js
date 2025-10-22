// ------------------------------------------------------------qyc-version-1---
// Name     : Kardex Interface
// Author   : CSL
// Version  : 1.0
// Database : SQL
// Notes    : Testing app to generate a kardex file (from a selected document line)
// ------------------------------------------------------------qyc-version-1---
// Changelog
//
function custom_SMS_KardexInterface($http, $templateCache, $log, $filter, $mdDialog, sharedService, flashService, customizeHelper, appService, b1Document, CONFIG, SETTINGS) {
    const self = this;

    const templateUrl = `custom/kardex-interface.html`;
    const name = "kardex_interface";
    const role = "*";

    let scope;
    let vm;
    let args;

    self.bootstrap = () => {
        $http.get(templateUrl).then(function (response) {
            if ($templateCache.get(templateUrl)) {
                $templateCache.remove(templateUrl);
            }
            $templateCache.put(templateUrl, response.data);
        });

        customizeHelper.addCustomApp(appName, templateUrl, name, role);
    };

    self.changeMenu = (sections) => {
        const entry = customizeHelper.getCustomMenuEntry(appName, name, role, "file_present", CONFIG.colorPalette.blue_1, false, "beta");
        const index = _.findIndex(sections, x => x.name == "inventory");
        sections[index].pages.push(entry);
    };

    self.initCustomApp = async (c, s, a) => { //c=controller,s=scope,a=arguments
        vm = c;
        scope = s;
        args = a;

        vm.objTypes = ["59", "60", "67"] //goods receipt; goods issue; inventory transfer

        vm.init = self.init;
        vm.reset = self.reset;
        vm.onSave = self.onSave;
        vm.onDocumentSearch = self.onDocumentSearch;
        vm.onItemSearch = self.onItemSearch;
        vm.onDocumentSelection = self.onDocumentSelection;

        vm.init();

        //Set focus to first empty field
        const arrayOfValues = ["vm.model.document", "vm.model.item"]
        var watchFocusFirstEmpty = scope.$watchGroup(arrayOfValues,
            function (newValues, oldValues) {
                let last_changed;
                var changedIndex = newValues.findIndex(function (val, key) {
                    return val !== oldValues[key];
                });

                last_changed = arrayOfValues[changedIndex];
                if (angular.isDefined(last_changed)) {
                    if (newValues[changedIndex] == null || newValues[changedIndex] == undefined) {
                        return;
                    }

                    if (CONFIG.devModeFrontend) {
                        console.log(`last_changed: ${last_changed}`);
                    }

                    sharedService.form.focusFirstEmpty();
                }
            });
    };

    self.init = function () {
        try {
            scope.CONFIG = CONFIG;
            scope.SETTINGS = SETTINGS;

            vm.reset();
        }
        catch (ex) {
            $log.error(ex);
        }
    };

    self.reset = function () {
        try {
            vm.model = {
                document: null,
                item: null,
                quantity: null
            }
        }
        catch (ex) {
            $log.error(ex);
        }
    };

    // -----------------------------------------------------
    // DOCUMENTS
    // -----------------------------------------------------
    self.onDocumentSearch = function (query) {
        try {
            const q = query ? query.trim().toUpperCase() : "";
            if (q == "" || q == "undefined") {
                q = "";
            }

            return b1Document.api.search(vm.objTypes, q)
                .then(function (response) {
                    if (response.success === true) {
                        return response.data || [];
                    }
                    else {
                        return [];
                    }
                })
                .catch(function (error) {
                    flashService.Error(error.message);
                });
        }
        catch (ex) {
            $log.error(ex);
        }
    }

    self.onDocumentSelection = function (document) {
        try {
            if (!document) {
                return;
            }

            document.lines = [];
            b1Document.api.getDocumentLines(document.objType, document.docEntry)
                .then(function (response) {
                    if (response.success === true) {
                        document.lines = angular.copy(response.data);
                    }
                })
                .catch(function (error) {
                    flashService.Error(error.message);
                });
        }
        catch (ex) {
            $log.error(ex);
        }
    }

    // -----------------------------------------------------
    // ITEM
    // -----------------------------------------------------
    self.onItemSearch = function (query) {
        const q = query ? query.trim().toUpperCase() : "";
        if (q === "" || q === "undefined") {
            return vm.model.document.lines || [];
        }

        return vm.model.document.lines.filter(createFilterFor(q));
    };

    function createFilterFor(query) {
        var lowercaseQuery = query.toLowerCase();
        return function (row) {
            var match =
                row.item.itemCode.toString().toLowerCase().indexOf(lowercaseQuery) != -1
                ||
                row.item.itemDescription.toString().toLowerCase().indexOf(lowercaseQuery) != -1

            return match;
        };
    }

    // -----------------------------------------------------
    // SAVE
    // -----------------------------------------------------
    self.onSave = async function (ev) {
        try {
            ev.preventDefault();

            if (!vm.model.document && !vm.model.document.docEntry) {
                return;
            }

            if (!vm.model.item && !vm.model.item.itemCode) {
                return;
            }

            if (!vm.model.quantity || vm.model.quantity == 0) {
                return;
            }

            const confirm = $mdDialog.confirm()
                .title($filter("translate")("post").concat("?"))
                .ariaLabel($filter("translate")("post"))
                .ok($filter("translate")("yes"))
                .cancel($filter("translate")("cancel"))
                .theme("confirm")
                .multiple(true);

            $mdDialog.show(confirm)
                .then(async function () {
                    const fileName = new Date().getTime() + ".txt";

                    var response = await appService.api.file.write({
                        date: new Date().toISOString(),
                        fileName: fileName,
                        text: `${vm.model.document.docEntry};${vm.model.item.lineNum};${vm.model.item.item.itemCode};${vm.model.quantity}`
                    });

                    if (response.success == true) {
                        flashService.Success(response.message);
                        flashService.Info(response.data);
                        vm.reset();
                    }
                    else {
                        flashService.Error(response.message);
                    }
                });
        }
        catch (ex) {
            $log.error(ex);
        }
    };

    // -------------------------------------------------
    // TRANSLATIONS
    // -------------------------------------------------
    self.translations = () => {
        return {
            de: {
                "kardex_interface": "Kardex Interface",
            },
            en: {
                "kardex_interface": "Kardex Interface",
            }
        };
    };

    // --------------------------------------------------------------------
    //
    // --------------------------------------------------------------------
    const s = {};
    s.bootstrap = self.bootstrap;
    s.changeMenu = self.changeMenu;
    s.translations = self.translations;
    s.initCustomApp = self.initCustomApp;
    return s;
}
