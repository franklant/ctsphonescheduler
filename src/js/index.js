import { hello } from "./test.js"

const NEW_ENTRY_FORM = $("#new-entry")

const NEW_ENTRY_NAME = $("#new-entry-name")
const SIGN_IN_BTN = $("#sign-in-btn")
const CLEAR_ERROR_BTN = $("#clear-error-btn")
const ERROR_ELEMENT = $("#error")

const SCHEDULE_TABLE = $("#schedule-table")

const CONFIRM_DIALOG = $("confirm-removal-dialog")

let BUTTON_TO_REMOVE = null
let TIMER_ID_TO_REMOVE = null

hello()

// TODO: figure out how to save information
// before the window is closed, each entries information into local storage or MongoDB.
// Once the webpage is reloaded, check if a previous save exists, and pull all of that data.
// Go back and parse the data, compare the current time to the entries 'time-out' and properly increment
// the timer if it doesn't match.

/**
 * A timer for each entry on the Schedule Table that keeps track of how long it's existed in the table.
 * If the timer reaches 2 hours, it will stop. Signaling the end of the users time on the phones.
 */
class EntryTimer {
    // the date object used to manipulate and show elapsed time
    _dateObject = null;

    // the counter used to store the number of seconds passed since construction
    _counter = null;

    // the id of the interval used to update the elapsed time
    _intervalId = null;

    // the name of the entry this timer belongs to
    _name = null;

    // the id of the dom element we'll use to display the elapsed time
    // _elapsedDomID = null;

    /**
     * Creates a timer for the specific entry given by 'name'.
     * @param {*} name The name of the user to create an entry for.
     */
    constructor(name) {
        this._dateObject = new Date()
        this._dateObject.setHours(0)
        this._dateObject.setMinutes(0)
        this._dateObject.setSeconds(0)

        this._counter = 0

        this._name = removeWhitespace(name)
        // this._elapsedDomID = domID
    }

    /**
     * Show the current Date object as a time string.
     */
    showTime() {
        if (this._dateObject) console.log(this._dateObject.toTimeString())
    }

    /**
     * Create an interval for this instance and start counting.
     */
    startTimer() {
        this._intervalId = setInterval(
            () => {
                // increment the counter
                this._counter += 1

                // convert 1 second to milliseconds
                let inMillis = this._counter * 1000

                // we'll only need the milliseconds to change
                this._dateObject.setHours(0)
                this._dateObject.setMinutes(0)
                this._dateObject.setSeconds(0)

                // update the date object
                this._dateObject.setMilliseconds(
                    this._dateObject.getMilliseconds() + inMillis
                )

                // trim to only show the numbers
                let dateTime = this._dateObject.toTimeString().substring(0, 9)

                let ENTRY_TIME_ELAPSED = $(`#${this._name}-timeElapsed`)

                ENTRY_TIME_ELAPSED.html(dateTime)

                // stop timer once 2 hours are reached
                if (this._dateObject.getHours() >= 2) {
                    // Grey out the table row and end the interval timer
                    ENTRY_TIME_ELAPSED.parent().css("background-color", "grey")
                    this.endTimer()
                }
            },
            1000
        )
    }

    /**
     * Clears the interval belonging to this instance.
     */
    endTimer() {
        clearInterval(this._intervalId)
    }
}


/**
 * Returns the current time and wether it's in the afternoon.
 * @returns An object containing the formatted 'time' and the current 'date'.
 */
function getCurrentTime() {
    let now = new Date()
    let hour = now.getHours()
    let min = now.getMinutes()
    let minString = String(min)

    if (minString.length <= 1) minString = "0" + minString

    // after noon
    if (hour >= 12) {
        if (hour > 12) hour = hour - 12

        return {
            time: `${hour}:${minString} PM`,
            date: now
        }
    }

    // midnight
    else if (hour === 0) {
        hour = hour + 12
        return {
            time: `${hour}:${minString} AM`,
            date: now
        }
    }

    // before noon
    return {
        time: `${hour}:${minString} AM`,
        date: now
    }
}

/**
 * Add two hours to the date object given.
 * @param {Date} date The date object to increase by two hours.
 * @returns An object with the formatted 'time' and the modified 'date' object.
 */
function add2HoursToTime(date) {
    // assuming the argument passed is a Date()
    const currentHour = date.getHours()
    date.setHours(currentHour + 2);     // adds 2 hours
    let now = new Date();
    let hour = date.getHours()
    let min = date.getMinutes()
    let minString = String(min)

    if (minString.length <= 1) minString = "0" + minString

    // after noon
    if (hour >= 12) {
        if (hour > 12) hour = hour - 12

        return {
            time: `${hour}:${minString} PM`,
            date: date,
        }
    }

    // midnight
    else if (hour === 0) {
        hour = hour + 12
        return {
            time: `${hour}:${minString} AM`,
            date: now
        }
    }

    // before noon
    return {
        time: `${hour}:${minString} AM`,
        date: date,
    }
}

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
    $(BUTTON_TO_REMOVE).parent().parent().remove()  // <tr> <- <td> <- <button>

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
            <td id="${idName}-btn">
                <!-- Allows the confirm modal to appear once the remove button is pressed. -->
                <button id="${idName}-btn" command="show-modal" commandfor="confirm-removal-dialog">Remove</button>
            </td>
        </tr>
    `
}

/**
 * Shows the dom element and the error message in the specified color.
 * @param {*} message The error message to show.
 * @param {*} color The color of the error message.
 */
function showError(message, color) {
    ERROR_ELEMENT.show()
    ERROR_ELEMENT.css("color", color)
    ERROR_ELEMENT.text(message)

    // give the user the ability to remove the error
    CLEAR_ERROR_BTN.show()
}

/**
 * Clears both the error and remove the hide error button.
 */
function clearError() {
    ERROR_ELEMENT.hide()
    CLEAR_ERROR_BTN.hide()
}

/**
 * Removes whitespace from the name and replaces it with a dash (-)
 * @param {*} name the name or text to remove whitespace from.
 * @returns The reformatted string or an empty string, if an error occurred.
 */
function removeWhitespace(name) {
    let splitName = name.split(" ")
    let reformattedName = ""

    for (let i = 0; i < splitName.length; i++) {
        if (i !== splitName.length - 1) {
            reformattedName += splitName[i] + "-"
        } else {
            reformattedName += splitName[i]
        }
    }

    return reformattedName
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
        if ($(ENTRY_INFO[0]).text() === newName) {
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
    let entryRemoveBtn = $(`#${idName}-btn`)
    entryRemoveBtn.on("click", () => {
        console.log("Hello: ", entryRemoveBtn)
        removeEntry(entryRemoveBtn, entryTimer._intervalId)
    })

    // clear fields
    NEW_ENTRY_NAME.val("")
    ERROR_ELEMENT.hide()
}

// TODO: now how can we get the elapsed time to show up (uniquely) for each entry????
// we found the answer. great work man.

$(window).on("beforeunload", (event) => {
    event.preventDefault()
    event.returnValue = true
})

$(document).ready(() => {
    ERROR_ELEMENT.hide()
    CLEAR_ERROR_BTN.hide()

    // prevent refreshing the screen when pressing enter
    // just submit the entry instead
    NEW_ENTRY_FORM.submit((event) => {
        event.preventDefault()
        submitNewEntry()
    })

    CONFIRM_DIALOG.on("click", () => {
        removalConfirmed()
    })

    SIGN_IN_BTN.on("click", () => {
        submitNewEntry()
    })

    CLEAR_ERROR_BTN.on("click", () => {
        clearError()
    })
})