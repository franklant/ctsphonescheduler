import { EntryTimer, getCurrentTime, add2HoursToTime } from "./timing.js"
import { showError, clearError, removeWhitespace } from "./util.js"

const NEW_ENTRY_FORM = $("#new-entry")
const NEW_ENTRY_NAME = $("#new-entry-name")
const SIGN_IN_BTN = $("#sign-in-btn")

const CLEAR_ERROR_BTN = $("#clear-error-btn")

const SCHEDULE_TABLE = $("#schedule-table")

const CONFIRM_DIALOG_BTN = $("#confirm-removal-btn")

let BUTTON_TO_REMOVE = null
let TIMER_ID_TO_REMOVE = null

// TODO: figure out how to save information
// before the window is closed, each entries information into local storage or MongoDB.
// Once the webpage is reloaded, check if a previous save exists, and pull all of that data.
// Go back and parse the data, compare the current time to the entries 'time-out' and properly increment
// the timer if it doesn't match.


/**
 * Removes the button element and entry timer marked for removal.
 * @returns Returns when there is an error.
 */
function removalConfirmed() { 
    if (BUTTON_TO_REMOVE === null || TIMER_ID_TO_REMOVE === null) { 
        showError("Problem removing '" + $(BUTTON_TO_REMOVE).attr("id") + "'.");
        return; 
    }

    // stop timer and remove the entry
    clearInterval(TIMER_ID_TO_REMOVE)
    BUTTON_TO_REMOVE.parent().parent().remove()  // <tr> <- <td> <- <button>

    BUTTON_TO_REMOVE = null;
    TIMER_ID_TO_REMOVE = null;
}


/**
 * Marks the given button element and entry timer for removal.
 * The confirm modal dictates wether or not the entry is actually removed.
 * @param {HTMLElement} btnElement ID of the entry's button element.
 * @param {Number} entryTimerId ID of the entry's timer.
 */
function removeEntry(btnElement, entryTimerId) {
    BUTTON_TO_REMOVE = btnElement;
    TIMER_ID_TO_REMOVE = entryTimerId;
}

/**
 * Creates a table entry for the schedule table and formats it to fit in the pages DOM.
 * @param {String} name Name belonging to the entry.
 * @param {String} timeIn The time the entry was created.
 * @param {String} timeOut The time 2 hours from when the entry was created.
 * @returns A table row for the schedule table.
 */
function tableEntry(name, timeIn, timeOut) {
    let idName = removeWhitespace(name)
    return `
        <tr>
            <td id="name">${name}</td>
            <td id="timeIn">${timeIn}</td>
            <td id="timeOut">${timeOut}</td>
            <td id="${idName}-timeElapsed">00:00:00</td>
            <td id="${idName}-remove">
                <!-- Allows the confirm modal to appear once the remove button is pressed. -->
                <button id="${idName}-remove-btn" command="show-modal" commandfor="confirm-removal-dialog">Remove</button>
            </td>
        </tr>
    `
}


function submitNewEntry() {
    let newName = NEW_ENTRY_NAME.val().trim();
    let newTimeIn = getCurrentTime()
    let newTimeOut = add2HoursToTime(newTimeIn.date)

    const WHITE_SPACE_REGX = /^\s+/
    const SPECIAL_CHARACTER_REGX = /[^a-zA-Z0-9\s]/

    if (newName.match(WHITE_SPACE_REGX) || newName === "") {
        showError("One or more fields are empty.", "red")
        return
    }

    if (newName.match(SPECIAL_CHARACTER_REGX)) {
        showError("Name cannot contain special characters.", "red")
        return
    }

    /// CHECK FOR DUPLICATE NAME FIRST ///
    const TABLE_ROWS = SCHEDULE_TABLE.children()    // first child is tbody regardless (sigh), next child is the actual rows
    const NUM_ENTRIES = TABLE_ROWS.length

    // start at one to skip the header/tbody element
    for (let i = 1; i < NUM_ENTRIES; i++) {
        const ENTRY_INFO = $(TABLE_ROWS[i]).children()

        // check any of the entry names match the new name to be entered
        if ($(ENTRY_INFO[0]).text().toLowerCase() === newName.toLowerCase()) {
            showError(`${newName} has already signed in.`, "green")
            NEW_ENTRY_NAME.val("")
            return
        }

        /// TODO: LOOSER CHECK TO ALLOW SAME PERSON TO SIGN IN ONLY IF THEY ARE NOT IN A ROTATION
    }

    // create a timer for the entry
    let idName = removeWhitespace(newName)
    let entryTimer = new EntryTimer(idName)
    entryTimer.startTimer()

    // add the entry to the schedule table
    SCHEDULE_TABLE.append(
        tableEntry(
            newName,
            newTimeIn.time,
            newTimeOut.time
        )
    )

    // add a click listener to remove the entry
    let entryRemoveBtn = $(`#${idName}-remove-btn`)
    entryRemoveBtn.on("click", () => {
        removeEntry(entryRemoveBtn, entryTimer._intervalId)
    })

    // clear fields
    NEW_ENTRY_NAME.val("")
    clearError()
}

// TODO: now how can we get the elapsed time to show up (uniquely) for each entry????
// we found the answer. great work man.

$(window).on("beforeunload", (event) => {
    event.preventDefault()
    event.returnValue = true
})

$(document).ready(() => {
    clearError()

    // prevent refreshing the screen when pressing enter
    // just submit the entry instead
    NEW_ENTRY_FORM.submit((event) => {
        event.preventDefault()
        submitNewEntry()
    })

    CONFIRM_DIALOG_BTN.on("click", () => {
        removalConfirmed()
    })

    SIGN_IN_BTN.on("click", () => {
        submitNewEntry()
    })

    CLEAR_ERROR_BTN.on("click", () => {
        clearError()
    })
})