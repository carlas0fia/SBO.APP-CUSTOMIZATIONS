// ------------------------------------------------------------qyc-version-1---
// Name     : PDC - Routing Sequence
// Author   : CSL
// Version  : 2.0
// Notes    : Only allow STARTED/PARTIAL_FEEDBACK/FULL_FEEDBACK actions on a routing sequence, if a defined previous one was finished
// ------------------------------------------------------------qyc-version-1---
//
// For the application to run correctly, some UDTs and UDFs are required
//    | Name                      | Description              | Definition                |
//    | ------------------------- | ------------------------ | ------------------------- |
//    | WOR1.U_VDC_REQRS          | Erfordert Afo            |  AlphaNumeric, Length 20  |
//    | ITT1.U_VDC_REQRS          | Erfordert Afo            |  AlphaNumeric, Length 20  |
//
// ------------------------------------------------------------qyc-version-1---
function custom_APP_PDC_RoutingSequence($sql, $log, $filter, flashService) {
    const self = this;

    let scope;
    let vm;

    self.bootstrap = () => {
    };

    self.pdcRoutingSequence = (args) => {
        vm = args.vm;

        vm.checkDependency = self.checkDependency;

        // -------------------------------------------------------------------
        // STARTED: 1
        // -------------------------------------------------------------------
        vm._start = vm.start;
        vm.start = async function (ev) {
            ev.preventDefault();
            if (await vm.checkDependency()) {
                vm._start(ev);
            }
        };

        // -------------------------------------------------------------------
        // INTERRUPTED: 2
        // -------------------------------------------------------------------
        vm._pause = vm.pause;

        // -------------------------------------------------------------------
        // CONTINUED: 3
        // -------------------------------------------------------------------
        vm._continue = vm.continue;

        // -------------------------------------------------------------------
        // FINISHED: 4
        // -------------------------------------------------------------------
        vm._nothingHappens = vm.nothingHappens;
        vm._automaticReceipt = vm.automaticReceipt;
        vm._automaticReceiptClosePo = vm.automaticReceiptClosePo;
        vm._onReceiptFromProduction = vm.onReceiptFromProduction;

        // -------------------------------------------------------------------
        // PARTIAL_FEEDBACK: 5
        // -------------------------------------------------------------------
        vm._partialFeedbackPrompt = vm.partialFeedbackPrompt;
        vm.partialFeedbackPrompt = async function () {
            if (await vm.checkDependency()) {
                vm._partialFeedbackPrompt(ev);
            }
        };

        // -------------------------------------------------------------------
        // FULL_FEEDBACK: 9
        // -------------------------------------------------------------------
        vm._done = vm.done;
        vm.done = async function () {
            if (await vm.checkDependency()) {
                vm._done();
            }
        };
    }

    self.checkDependency = async function () {
        var canContinue;
        try {
            let response = await $sql(`
                    SELECT  COALESCE(WOR1."U_VDC_REQRS", '') AS "u_VDC_REQRS",
                            (
                                SELECT  _WOR1."U_QYCSTATU"
                                FROM    WOR1 AS _WOR1
                                WHERE   _WOR1."DocEntry" = WOR1."DocEntry"
                                AND     _WOR1."U_QYCAFO" = WOR1."U_VDC_REQRS"
                            ) AS "u_QYCSTATU"
                    FROM    WOR1
                    WHERE   WOR1."DocEntry" = {0}
                    AND     WOR1."U_QYCAFO" = '{1}'
                `, [vm.sequence.productionOrder.docEntry, vm.sequence.rsId]);
            if (response.success) {
                if (response.data && response.data.row && response.data.row.length > 0) {
                    var row = response.data.row[0];
                    if (row) {
                        var u_VDC_REQRS = row.u_VDC_REQRS || ""; //coalesce to empty, comes as null
                        var u_QYCSTATU = row.u_QYCSTATU;

                        // CONTINUE: If no dependency or dependency is finished
                        if (u_VDC_REQRS == "" || u_QYCSTATU == 2) {
                            canContinue = true;
                        }
                        // BREAK: alert user
                        else {
                            canContinue = false;
                            flashService.Warn($filter("translate")("rs_must_be_finished", { afo: u_VDC_REQRS }));
                        }
                    }
                }
            }
            else {
                flashService.Error(response.message);
            }
        }
        catch (ex) {
            flashService.Error($filter("translate")("customize_service_error"));
            $log.error(ex);
        }

        return canContinue;
    }

    self.translations = {
        de: {
            "rs_must_be_finished": `AFO {{afo}} muss zuerst beendet werden`
        },
        en: {
            "rs_must_be_finished": `Routing Sequence {{afo}} must be finished!`
        }
    };

    // It's important that we pass on the bootstrap method - this will be called on app start
    const s = {};
    s.bootstrap = self.bootstrap;
    s.translations = self.translations;
    s.pdcRoutingSequence = self.pdcRoutingSequence;
    return s;
}