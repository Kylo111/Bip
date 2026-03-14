// Minimal side service — listens for ALL types of incoming data

AppSideService({
    onInit() {
        console.log("BG-TEST SIDE: === Initialized ===");

        // Try to also listen via raw messaging API
        try {
            var messaging = require("@aspect/side-service").messaging;
            if (messaging && messaging.peerSocket) {
                messaging.peerSocket.addListener("message", function (payload) {
                    console.log("BG-TEST SIDE: *** RAW MESSAGE ***:", JSON.stringify(payload));
                });
                console.log("BG-TEST SIDE: Raw messaging listener added");
            }
        } catch (e) {
            console.log("BG-TEST SIDE: Raw messaging not available:", e);
        }
    },

    onRun() {
        console.log("BG-TEST SIDE: Running");
    },

    onRequest(req, res) {
        console.log("BG-TEST SIDE: *** RECEIVED REQUEST ***");
        console.log("BG-TEST SIDE: method =", req.method);
        console.log("BG-TEST SIDE: params =", JSON.stringify(req.params));

        res(null, {
            status: "ok",
            message: "BG test received OK",
            timestamp: Date.now()
        });
    },

    onCall(req) {
        console.log("BG-TEST SIDE: *** RECEIVED CALL ***");
        console.log("BG-TEST SIDE: data =", JSON.stringify(req));
    },

    onReceivedFile(fileInfo) {
        console.log("BG-TEST SIDE: *** RECEIVED FILE ***:", JSON.stringify(fileInfo));
    },

    onDestroy() {
        console.log("BG-TEST SIDE: Destroyed");
    }
});
