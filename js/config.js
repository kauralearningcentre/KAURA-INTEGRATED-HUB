export const GAS_ENDPOINT_KLC =
    "https://script.google.com/macros/s/AKfycbzPrAaW3QQFn4lHkLOMH8qMYX48dCBqhJCPmnJTLrEg1cP9RS-yXBr4wLQu3w2JaZZ0/exec";

export const GAS_ENDPOINT_AGRI =
    "https://script.google.com/macros/s/AKfycbwfUSU9NjyFTEqL8hTMpI75w-O6fzcsHbSA8phTjfFi59UkP3KuI0qIPTJJb0iy_Q7J/exec";

export const GAS_CODE_KLC = `function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var payload = {
    classes: sheetToObjects(ss.getSheetByName("Classes")),
    students: sheetToObjects(ss.getSheetByName("Students")),
    logs: sheetToObjects(ss.getSheetByName("Attendance_Log")),
    modules: sheetToObjects(ss.getSheetByName("Modules"))
  };
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export const GAS_CODE_AGRI = `function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var payload = {
    dataTanaman: ss.getSheetByName("Data Tanaman").getDataRange().getValues(),
    logMonitoring: ss.getSheetByName("Log_Monitoring").getDataRange().getValues(),
    logPanen: ss.getSheetByName("Log_Panen").getDataRange().getValues()
  };
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}`;
