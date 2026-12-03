import { Router } from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import { previewMessageValidator, sendMessageValidator } from "../validators/conversation.validator.js"
import validate from "../middleware/validate.middleware.js"
import { deleteConversation, getAllConversation, getmessageByConversation, handleMessage, handlePreviewMessage } from "../controller/conversation.controller.js"
import asyncHandler from "../utils/asyncHandler.js"

const router = Router()

router.post("/", authMiddleware, sendMessageValidator, validate, asyncHandler(handleMessage))

router.post("/preview", authMiddleware, previewMessageValidator, validate, asyncHandler(handlePreviewMessage))

router.get("/", authMiddleware, asyncHandler(getAllConversation))

router.get("/messages/:conversationId", authMiddleware, asyncHandler(getmessageByConversation))

router.delete("/delete/conversation/:conversationId", authMiddleware, asyncHandler(deleteConversation))

export default router