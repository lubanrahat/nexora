"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { DicesIcon } from "lucide-react"
import { nanoid } from "nanoid"
import { useRouter } from "next/navigation"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import { createBot, deleteBot, updateBot } from "@/actions/bot"
import { ChatAvatar } from "@/components/chat-avatar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { createBotSchema, type CreateBotInput } from "@/lib/validations/bot"

const PRESETS = [
  "Research assistant",
  "Code reviewer",
  "Writing editor",
  "Tutor",
]

type EditableBot = {
  id: string
  name: string
  job: string
  instructions: string | null
  avatar: string
}

function emptyBot(): CreateBotInput {
  return { name: "", job: "", instructions: "", avatar: nanoid() }
}

function botFormValues(bot: EditableBot): CreateBotInput {
  return {
    name: bot.name,
    job: bot.job,
    instructions: bot.instructions ?? "",
    avatar: bot.avatar,
  }
}

function BotDialog({
  children,
  bot,
  open: openProp,
  onOpenChange,
}: {
  // The trigger is optional so a caller can open the dialog from elsewhere,
  // like a menu item.
  children?: React.ReactElement
  bot?: EditableBot
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const router = useRouter()
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] =
    React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const open = openProp ?? uncontrolledOpen
  const isEditing = bot !== undefined
  const defaultValues = React.useMemo(
    () => (bot ? botFormValues(bot) : emptyBot()),
    [bot]
  )
  const form = useForm<CreateBotInput>({
    resolver: zodResolver(createBotSchema),
    defaultValues,
  })

  function setOpen(nextOpen: boolean) {
    if (openProp === undefined) {
      setUncontrolledOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
  }

  const job = useWatch({ control: form.control, name: "job" })
  const avatar = useWatch({ control: form.control, name: "avatar" })
  const { errors, isSubmitting } = form.formState

  async function onSubmit(values: CreateBotInput) {
    const result = bot
      ? await updateBot(bot.id, values)
      : await createBot(values)

    if ("error" in result) {
      form.setError("root", { message: result.error })
      return
    }

    toast.add({
      title: isEditing ? "Bot updated" : "Bot created",
      description: isEditing
        ? `${result.bot.name}'s changes were saved.`
        : `${result.bot.name} is ready to meet you.`,
    })

    form.reset(bot ? botFormValues(result.bot) : emptyBot())
    setOpen(false)
  }

  async function onDelete() {
    if (!bot) {
      return
    }

    setIsDeleting(true)

    try {
      const result = await deleteBot(bot.id)

      if ("error" in result) {
        form.setError("root", { message: result.error })
        setDeleteConfirmationOpen(false)
        return
      }

      toast.add({
        title: "Bot deleted",
        description: `${result.bot.name} and its direct chat were deleted.`,
      })

      form.reset(emptyBot())
      setDeleteConfirmationOpen(false)
      setOpen(false)
      router.replace("/")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) {
          form.reset(bot ? botFormValues(bot) : emptyBot())
        }
      }}
    >
      {children ? <DialogTrigger render={children} /> : null}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit bot" : "New bot"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update its face, name, and job."
              : "Give it a face, a name, and a job to do."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <ToggleGroup
              variant="outline"
              size="sm"
              className="flex-wrap"
              value={job ? [job] : []}
              onValueChange={(value) => {
                if (value[0]) {
                  form.setValue("job", value[0], {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              }}
            >
              {PRESETS.map((preset) => (
                <ToggleGroupItem
                  key={preset}
                  value={preset}
                  className="rounded-full"
                >
                  {preset}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            <Field orientation="horizontal">
              <ChatAvatar seed={avatar} className="size-10" />
              <FieldContent>
                <FieldTitle>Face</FieldTitle>
                <FieldDescription>
                  Shuffle until you find one you like.
                </FieldDescription>
              </FieldContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  form.setValue("avatar", nanoid(), { shouldDirty: true })
                }
              >
                <DicesIcon data-icon="inline-start" />
                Shuffle
              </Button>
            </Field>

            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="bot-name">Name</FieldLabel>
              <Input
                id="bot-name"
                placeholder="Ada"
                aria-invalid={!!errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field data-invalid={!!errors.job}>
              <FieldLabel htmlFor="bot-job">Job</FieldLabel>
              <Input
                id="bot-job"
                placeholder="Research assistant"
                aria-invalid={!!errors.job}
                {...form.register("job")}
              />
              <FieldError errors={[errors.job]} />
            </Field>

            <Field data-invalid={!!errors.instructions}>
              <FieldLabel htmlFor="bot-instructions">
                How it should work
              </FieldLabel>
              <Textarea
                id="bot-instructions"
                placeholder="Answer briefly, cite sources, and ask before running anything destructive."
                className="min-h-20 resize-none"
                aria-invalid={!!errors.instructions}
                {...form.register("instructions")}
              />
              <FieldError errors={[errors.instructions]} />
            </Field>
          </FieldGroup>

          <FieldError errors={[errors.root]} />

          <DialogFooter className="sm:justify-between">
            {isEditing && (
              <AlertDialog
                open={deleteConfirmationOpen}
                onOpenChange={setDeleteConfirmationOpen}
              >
                <AlertDialogTrigger
                  render={
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={isDeleting || isSubmitting}
                    />
                  }
                >
                  Delete bot
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete {bot.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This also deletes its direct chat. This action cannot be
                      undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      type="button"
                      variant="destructive"
                      disabled={isDeleting}
                      onClick={() => void onDelete()}
                    >
                      {isDeleting && <Spinner data-icon="inline-start" />}
                      Delete bot
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || isDeleting}>
                {isSubmitting && <Spinner data-icon="inline-start" />}
                {isEditing ? "Save changes" : "Create bot"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export { BotDialog }
