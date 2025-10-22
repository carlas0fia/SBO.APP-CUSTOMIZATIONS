// ------------------------------------------------------------qyc-version-1---
// Name     : Show database name in toolbar
// Author   : CSL
// Version  : 1.0
// ------------------------------------------------------------qyc-version-1---
function custom_APP_ShowDatabaseName(CONFIG) {
    const self = this;

    self.login = () => {
        CONFIG.showDatabaseName = true;
    };

    const s = {};
    s.login = self.login;
    return s;
}
