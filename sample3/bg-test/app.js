App({
  globalData: {},
  onCreate(options) {
    console.log("BG-TEST APP v3: onCreate");
    console.log("BG-TEST APP v3: Doing NOTHING here to avoid blocking slots.");
  },
  onDestroy(options) {
    console.log("BG-TEST APP v3: onDestroy");
  }
});
