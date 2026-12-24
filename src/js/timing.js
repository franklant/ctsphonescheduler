import { removeWhitespace } from "./util.js";

/**
 * A timer for each entry on the Schedule Table that keeps track of how long it's existed in the table.
 * If the timer reaches 2 hours, it will stop. Signaling the end of the users time on the phones.
 */
export class EntryTimer {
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
export function getCurrentTime() {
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
export function add2HoursToTime(date) {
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