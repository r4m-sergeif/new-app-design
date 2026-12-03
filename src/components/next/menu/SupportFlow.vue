<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import TextField from '@/components/ui/TextField.vue'
import FieldStack from '@/components/ui/FieldStack.vue'

withDefaults(
  defineProps<{
    step?: string
  }>(),
  {
    step: `chat`,
  },
)
const chatName = ref(``)
const chatEmail = ref(``)
const feedbackText = ref(``)
const replyEmail = ref(``)
const useCases = [`Planning routes`, `Navigation`, `Proof of delivery`, `Dispatch`, `Field sales`]
const selectedUseCases = ref<string[]>([])
const toggleUseCase = (useCase: string) =>
  (selectedUseCases.value = selectedUseCases.value.includes(useCase)
    ? selectedUseCases.value.filter((item) => item !== useCase)
    : [...selectedUseCases.value, useCase])
</script>

<template>
  <NextScope>
    <div v-if="step === `chat`" class="su">
      <StatusBar />
      <ScreenHeader back="Help" title="Live Chat" subtitle="Minimize to keep the chat open on your route">
        <span class="su__tools">
          <IconButton icon="minus" label="Minimize chat" />
          <IconButton icon="more" label="Chat options" />
        </span>
      </ScreenHeader>
      <div class="su__body">
        <div class="su__agent">
          <span class="su__avatar">J<i></i></span>
          <span>
            <b>Javier</b>
            <small>Customer Success · usually replies in 2 min</small>
          </span>
        </div>
        <p class="su__bubble">Hi! Tell us who you are and what you need help with. We'll pick it up right away.</p>
        <FieldStack>
          <TextField
            v-model="chatName"
            label="Name"
            placeholder="Your name"
            icon="user"
          />
          <TextField
            v-model="chatEmail"
            label="Email"
            placeholder="The one you use for Route4Me"
            icon="share"
            type="email"
          />
        </FieldStack>
      </div>
      <footer class="su__foot">
        <AppButton block :disabled="!chatName || !chatEmail">Start Chat</AppButton>
      </footer>
    </div>
    <div v-else-if="step === `feedback`" class="su">
      <StatusBar />
      <ScreenHeader back="Menu" title="Share Feedback" subtitle="Tell us how Route4Me fits your day" />
      <div class="su__body">
        <p class="su__label">What do you use it for?</p>
        <div class="su__chips">
          <button
            v-for="useCase in useCases"
            :key="useCase"
            class="su__chip"
            :class="{ 'su__chip--on': selectedUseCases.includes(useCase) }"
            type="button"
            @click="toggleUseCase(useCase)"
          >{{ useCase }}</button>
        </div>
        <p class="su__label">Anything we should know?</p>
        <textarea
          class="su__area"
          rows="4"
          placeholder="Your workflow, what slows you down, what you'd add…"
          v-model="feedbackText"
        ></textarea>
        <FieldStack>
          <TextField
            v-model="replyEmail"
            label="Email for a Reply"
            placeholder="Optional"
            icon="share"
            type="email"
          />
        </FieldStack>
        <p class="su__note">Read by the product team. We reply only if you leave an email.</p>
      </div>
      <footer class="su__foot">
        <AppButton block :disabled="!feedbackText.trim() && !selectedUseCases.length">Send Feedback</AppButton>
      </footer>
    </div>
    <div v-else class="su su--done">
      <StatusBar />
      <div class="su__done">
        <span class="su__done-icon">
          <Icon name="check" :size="34" :stroke="3" />
        </span>
        <b>Thanks for the feedback</b>
        <span>The product team reads every message. It helps us decide what to build next.</span>
      </div>
      <footer class="su__foot">
        <AppButton block variant="secondary">Back to Routes</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.su {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.su__tools {
  top: 52px;
  right: var(--sp-gutter);
  gap: 4px;
  display: flex;
  position: absolute;
}
.su__body {
  padding: 22px var(--sp-gutter) 0;
  flex-direction: column;
  gap: 12px;
  display: flex;
}
.su__agent {
  align-items: center;
  gap: 12px;
  display: flex;
}
.su__agent > span:last-child {
  flex-direction: column;
  display: flex;
}
.su__agent b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.su__agent small {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.su__avatar {
  background: var(--c-primary);
  width: 44px;
  height: 44px;
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: relative;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.su__avatar i {
  border: 2px solid var(--c-bg);
  background: var(--c-success);
  border-radius: 50%;
  width: 12px;
  height: 12px;
  position: absolute;
  bottom: 0;
  right: 0;
}
.su__bubble {
  background: var(--c-surface-2);
  border-radius: var(--r-xs) var(--r-lg) var(--r-lg) var(--r-lg);
  margin: 0 0 8px;
  padding: 12px 16px;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.su__label {
  margin: 8px 4px 0;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.su__chips {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  display: grid;
}
.su__chip:last-child:nth-child(odd) {
  grid-column: 1/-1;
}
.su__chip {
  white-space: nowrap;
  border: 1px solid var(--c-line-strong);
  background: var(--c-surface);
  height: 44px;
  cursor: pointer;
  border-radius: 999px;
  padding: 0 8px;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.su__chip--on {
  border-color: var(--c-primary);
  background: var(--c-primary-soft);
  color: var(--c-primary);
  font-weight: var(--fw-strong);
}
.su__area {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  font: inherit;
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-1);
  resize: none;
  padding: 16px;
}
.su__note {
  color: var(--c-text-3);
  margin: 0 4px;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.su__foot {
  padding: 0 var(--sp-gutter) 34px;
  margin-top: auto;
}
.su__done {
  text-align: center;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 36px;
  display: flex;
}
.su__done-icon {
  background: var(--c-success);
  width: 76px;
  height: 76px;
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  margin-bottom: 12px;
  display: inline-flex;
}
.su__done b {
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.su__done > span:not(.su__done-icon) {
  color: var(--c-text-2);
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.su--done .su__foot {
  margin-top: 0;
}
.su__body > :deep(*) {
  flex-shrink: 0;
}
</style>
