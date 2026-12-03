import { body } from "express-validator"

export const sendMessageValidator = [
    body("content")
        .exists().withMessage("content id required").bail()
        .isString().withMessage("content must be a string").bail()
        .custom((value) => value.trim().length > 0).withMessage('Message content cannot be empty'),

    body("conversation")
        .optional({ values: 'null' })
        .isMongoId().withMessage('Conversation must be a valid id'),
]

export const previewMessageValidator = [
    body("messages")
        .isArray({ min: 1, max: 3 }).withMessage("A preview can contain up to two questions").bail()
        .custom((messages) => {
            if (messages[messages.length - 1]?.role !== "user") return false

            return messages.every((message, index) => {
                const expectedRole = index % 2 === 0 ? "user" : "assistant"
                return message?.role === expectedRole
                    && typeof message.content === "string"
                    && message.content.trim().length > 0
                    && message.content.length <= (message.role === "user" ? 4000 : 12000)
            })
        }).withMessage("Preview messages must alternate between user and assistant"),
]