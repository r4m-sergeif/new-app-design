<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import Banner from '@/components/ui/Banner.vue'
import { ASSET_INTENT_COPY, useDriverSession, type createDriverSession, type STOP_ASSETS } from '@/modules/stores/driver-session'
import AssetIllustration from '@/components/shared/AssetIllustration.vue'
import Barcode from '@/components/shared/Barcode.vue'
import FieldGrid from '@/components/ui/FieldGrid.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import g_ from '@/assets/img/g_.jpg'
import h_ from '@/assets/img/h_.jpg'

type DriverSession = ReturnType<typeof createDriverSession>
type Asset = (typeof STOP_ASSETS)[number]

interface StatusBanner {
  tone: string
  icon: string
  title: string
  text: string
}

interface IdentifierField {
  label: string
  value: string
  mono: boolean
}

const { assetActions, assetFlow, selectedAsset, STOP: stop } = useDriverSession() as DriverSession
const asset: ComputedRef<Asset> = selectedAsset
const intentCopy = computed(() => ASSET_INTENT_COPY[asset.value.intent])
const doneEntry = computed<{ at: string } | undefined>(() => assetFlow.done[asset.value.id])
const statusBanner = computed<StatusBanner>(() => {
  const current = asset.value
  return doneEntry.value
    ? {
        tone: `success`,
        icon: `check`,
        title: `${intentCopy.value.verb} ${current.intent === `drop` ? `at` : `from`} ${current.place}`,
        text: `Today, ${doneEntry.value.at}`,
      }
    : current.intent === `drop`
      ? {
          tone: `info`,
          icon: `drop`,
          title: `Drop off at ${current.place}`,
          text: `On your vehicle since ${current.since}`,
        }
      : {
          tone: `info`,
          icon: `pickup`,
          title: `Pick up from ${current.place}`,
          text: `Waiting for you at the yard`,
        }
})
const identifiers = computed<IdentifierField[]>(() => [
  {
    label: `Serial Number`,
    value: asset.value.serial,
    mono: true,
  },
  {
    label: `Seal Number`,
    value: asset.value.seal,
    mono: true,
  },
])
</script>

<template>
  <div class="detail">
    <StatusBar />
    <ScreenHeader :back="stop.name" :title="asset.name" :subtitle="`${asset.type} · ${asset.features}`" @back="assetActions.back()" />
    <div class="detail__body">
      <Banner :tone="statusBanner.tone" :icon="statusBanner.icon" :title="statusBanner.title" :text="statusBanner.text" />
      <figure class="detail__photo">
        <img
          v-if="protoSettings.design === `next`"
          class="detail__img"
          :src="asset.kind === `trailer` ? h_ : g_"
          alt=""
          draggable="false"
        />
        <AssetIllustration v-else :kind="asset.kind" :number="asset.code.split(`-`).pop()" />
        <figcaption class="detail__stamp"><Icon name="camera" :size="13" :stroke="2.2" /> Photo · {{ asset.since ?? `6:40 AM` }}</figcaption>
        <button class="detail__shoot" type="button" aria-label="Take Photo">
          <Icon name="camera" :size="20" />
        </button>
      </figure>
      <section class="detail__card">
        <div class="detail__code">
          <div>
            <p class="detail__label">Label Code</p>
            <p class="detail__value">{{ asset.code }}</p>
          </div>
          <Barcode class="detail__barcode" :code="asset.code" :width="72" :height="34" color="currentColor" />
        </div>
        <FieldGrid :items="identifiers" />
      </section>
      <SectionHeader class="detail__h" title="Specifications" />
      <section class="detail__card">
        <FieldGrid :items="asset.specs" :columns="3" />
      </section>
      <button class="detail__report" type="button" @click="assetActions.report(asset)"><Icon name="alert-circle" :size="18" /> Report Damage or a Problem </button>
    </div>
    <footer class="detail__footer">
      <AppButton v-if="doneEntry" variant="secondary" icon="check" block disabled>{{ intentCopy.verb }} {{ doneEntry.at }}</AppButton>
      <AppButton v-else icon="scan" block @click="assetActions.openScanner(asset)">{{ intentCopy.scan }}</AppButton>
    </footer>
  </div>
</template>

<style scoped>
.detail__img {
  object-fit: cover;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.detail {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.detail__body {
  min-height: 0;
  padding: 20px var(--sp-gutter) 120px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.detail__photo {
  height: 180px;
  margin: var(--sp-gap) 0 0;
  border-radius: var(--r-card);
  background:
    radial-gradient(90% 80% at 50% 0%, #fff 0%, transparent 70%),
    linear-gradient(180deg, var(--c-primary-soft) 0%, var(--c-surface-2) 100%);
  padding: 18px 14px 6px;
  position: relative;
  overflow: hidden;
}
.detail__stamp {
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  height: 26px;
  color: #fff;
  background: #161b2ab8;
  border-radius: 13px;
  align-items: center;
  gap: 5px;
  padding: 0 9px;
  display: inline-flex;
  position: absolute;
  top: 12px;
  left: 12px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.detail__shoot {
  background: var(--c-surface);
  width: 40px;
  height: 40px;
  box-shadow: var(--shadow-float);
  color: var(--c-text-1);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
  position: absolute;
  top: 10px;
  right: 12px;
}
.detail__card {
  margin-top: var(--sp-gap);
  padding: var(--sp-card);
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
}
.detail__code {
  border-bottom: 1px dashed var(--c-line-strong);
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 14px;
  display: flex;
}
.detail__label {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.detail__value {
  margin: 2px 0 0;
  font-family: var(--ts-mono-l-family);
  font-size: var(--ts-mono-l-size);
  font-weight: var(--ts-mono-l-weight);
  line-height: var(--ts-mono-l-lh);
  letter-spacing: var(--ts-mono-l-ls);
  text-transform: var(--ts-mono-l-tt);
}
.detail__barcode {
  color: var(--c-text-1);
  opacity: 0.85;
}
.detail__h {
  margin-top: var(--sp-section);
}
.detail__report {
  height: 44px;
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 0 4px;
  display: inline-flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.detail__footer {
  padding: 28px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 34%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
