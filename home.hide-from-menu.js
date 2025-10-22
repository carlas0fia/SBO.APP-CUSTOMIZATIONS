// ------------------------------------------------------------qyc-version-1---
// Name     : Home - Hide from Menu
// Author   : CSL
// Version  : 1.0
// Notes    : For when standard roles are needed in customizations, and hiding the menu in a specific customization is not an option
// ------------------------------------------------------------qyc-version-1---
function custom_HOME_HideFromMenu($log) {
    const self = this;

    let scope;
    let vm;

    self.bootstrap = () => {
    };

    self.changeMenu = (sections) => {
        var menu_sections = [
            //"settings"
        ];

        var menu_pages = [
            //"issue_for_production",
        ];

        //Remove entire section
        menu_sections.map(function (name) {
            var section = _.find(sections, ['name', name]);
            if (section) {
                _.remove(sections, section);
                $log.info(`Menu Customization: Section '${name.toUpperCase()}' was removed from menu.`);
            }
        });

        //remove app
        menu_pages.map(function (name) {
            for (const section of sections) {
                var menu = _.find(section.pages, ['name', name]);
                if (menu) {
                    _.remove(section.pages, menu);
                    $log.info(`Menu Customization: Page '${name.toUpperCase()}' was removed from menu.`);
                    break;
                }
            }
        });
    };

    self.translations = {
        de: {
        },
        en: {
        }
    };

    // It's important that we pass on the bootstrap method - this will be called on app start
    const s = {};
    s.bootstrap = self.bootstrap;
    s.changeMenu = self.changeMenu;
    s.translations = self.translations;
    return s;
}
