const CLEAR_ERROR_BTN = $("#clear-error-btn")
const ERROR_ELEMENT = $("#error")

/**
 * Shows the dom element and the error message in the specified color.
 * @param {*} message The error message to show.
 * @param {*} color The color of the error message.
 */
export function showError(message, color) {
    ERROR_ELEMENT.show()
    ERROR_ELEMENT.css("color", color)
    ERROR_ELEMENT.text(message)

    // give the user the ability to remove the error
    CLEAR_ERROR_BTN.show()
}


/**
 * Clears both the error and removes the hide error button.
 */
export function clearError() {
    ERROR_ELEMENT.hide()
    CLEAR_ERROR_BTN.hide()
}


/**
 * Removes whitespace from the name and replaces it with a dash (-)
 * @param {*} name the name or text to remove whitespace from.
 * @returns The reformatted string or an empty string, if an error occurred.
 */
export function removeWhitespace(name) {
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