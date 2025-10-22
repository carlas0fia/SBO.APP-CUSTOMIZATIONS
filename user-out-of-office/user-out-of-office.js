// ------------------------------------------------------------qyc-version-1---
// Name     : User out of office
// Author   : CSL
// Version  : 1.0
// Notes    : Sets the OutOfOffice property of the user
// ------------------------------------------------------------qyc-version-1---
function custom($http, $templateCache, $stateRegistry, $filter, $sql, $log, customizeHelper, flashService, session, CONFIG, SETTINGS) {
    const self = this;

    const templateUrl = `custom/user-out-of-office.html`;
    const name = "user_out_of_office";
    const role = "OutOfOffice";

    let vm;
    let scope;

    self.bootstrap = () => {

        $http.get(templateUrl).then(function (response) {
            if ($templateCache.get(templateUrl)) {
                $templateCache.remove(templateUrl);
            }
            $templateCache.put(templateUrl, response.data);
        });

        customizeHelper.addCustomApp(appName, templateUrl, name, role);

        // Creating custom state
        $stateRegistry.register({
            name: "inventory.transactions.user-out-of-office",
            url: "/useroutofoffice",
            controllerAs: "vm",
            controller: "Customizing.Custom.Dialog.Ctrl",
            data: {
                authorizedRoles: [role]
            },
            resolve: {
                auth: [
                    "authResolver", function resolveAuthentication(authResolver) {
                        return authResolver.resolve();
                    }
                ]
            },
            ncyBreadcrumb: {
                label: "out_of_office"
            }
        });
    };

    self.changeMenu = (sections) => {
        const index = _.findIndex(sections, x => x.name === "administration");
        sections[index].pages.push({
            "role": role,
            "badge": "beta",
            "name": "out_of_office",
            "type": "link",
            "state": `custom.${appName}`,
            "aria_label": "out_of_office",
            "icon": "work",
            "color": CONFIG.colorPalette.red_1,
            "svgIcon": false
        });
    };


    self.initCustomApp = (c, s) => {
        vm = c;
        scope = s;

        vm.init = self.init;
        vm.reset = self.reset;
        vm.setOutOfOfficeStatus = self.setOutOfOfficeStatus;

        vm.init();

    };

    self.init = () => {
        try {
            scope.CONFIG = CONFIG;
            scope.SETTINGS = SETTINGS;


            vm.reset();
        }
        catch (ex) {
            $log.error(ex);
        }
    };

    self.reset = () => {
        vm.session = session;
        vm.url = `./api/images/${session.picture}?isUser=true&l1=${session.firstName[0]}&l2=${session.lastName[0]}`;
        vm.outOfOfficeStatus = null;

        self.getOutOfOfficeStatus();
    };


    self.getOutOfOfficeStatus = async function () {
        try {
            if (session.userId <= 0) {
                flashService.Error($filter("translate")("employee_is_not_user"));
                return;
            }
            await $sql(`
                    SELECT "OutOfOffic" FROM OUSR WHERE OUSR."USERID" = '{0}'
                    `,
                [session.userId])
                .then((response) => {
                    if (response.success) {
                        if (response.data && response.data.row && response.data.row.length > 0) {

                            vm.outOfOfficeStatus = response.data.row[0].OutOfOffic;

                        }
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


    self.setOutOfOfficeStatus = async function (status) {
        try {
            await $sql(`UPDATE OUSR SET "OutOfOffic" = '{0}' WHERE OUSR."USERID" = {1}`,
                [status, session.userId])
                .then((response) => {
                    if (response.success) {
                        flashService.Info($filter("translate")("user_out_of_office_status_update"));
                        session.setOutOfOffice(status);

                        self.getOutOfOfficeStatus();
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

    self.translations = () => {
        return {
            en: {
                user_out_of_office: "User out of office",
                user_out_of_office_status_update: "Out of office status updated!",
                out_of_office: "Out of office",
                employee_is_not_user: "No user assigned to employee!"
            },
            de: {
                user_out_of_office: "Benutzer abwesend",
                user_out_of_office_status_update: "Abwesenheits-Status aktualisiert!",
                out_of_office: "Abwesenheit",
                employee_is_not_user: "Kein Benutzer zu Mitarbeiter zugewiesen!",
            }
        };
    };

    // --------------------------------------------------------------------
    //
    // --------------------------------------------------------------------
    const s = {};
    s.bootstrap = self.bootstrap;
    s.initCustomApp = self.initCustomApp;
    s.changeMenu = self.changeMenu;
    s.translations = self.translations;
    return s;
}
