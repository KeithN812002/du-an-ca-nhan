import en from './en.json'
import vi from './vi.json'
import ja from './ja.json'
import enPermission from './permission/en.json'
import viPermission from './permission/vi.json'
import jaPermission from './permission/ja.json'
import enDynamicRoute from './dynamicRoute/en.json'
import viDynamicRoute from './dynamicRoute/vi.json'
import jaDynamicRoute from './dynamicRoute/ja.json'
import enDynamicRouteModulePage from './dynamicRoute/modulePage/en.json'
import viDynamicRouteModulePage from './dynamicRoute/modulePage/vi.json'
import jaDynamicRouteModulePage from './dynamicRoute/modulePage/ja.json'
import enDynamicRouteSsoCallback from './dynamicRoute/ssoCallback/en.json'
import viDynamicRouteSsoCallback from './dynamicRoute/ssoCallback/vi.json'
import jaDynamicRouteSsoCallback from './dynamicRoute/ssoCallback/ja.json'
import enRole from './role/en.json'
import viRole from './role/vi.json'
import jaRole from './role/ja.json'
import enUser from './user/en.json'
import viUser from './user/vi.json'
import jaUser from './user/ja.json'
import enEmailOutbox from './email-outbox/en.json'
import viEmailOutbox from './email-outbox/vi.json'
import jaEmailOutbox from './email-outbox/ja.json'
import enEmailTemplate from './email-template/en.json'
import viEmailTemplate from './email-template/vi.json'
import jaEmailTemplate from './email-template/ja.json'
import enShop from './shop/en.json'
import viShop from './shop/vi.json'
import jaShop from './shop/ja.json'
import enStore from './store/en.json'
import viStore from './store/vi.json'
import jaStore from './store/ja.json'

// One folder per domain namespace ({domain}/en.json + vi.json + ja.json). To add a namespace,
// import the three files above and add one key under each language below.
export const locales = {
    en: {
        ...en,
        permission: enPermission,
        dynamicRoute: {
            ...enDynamicRoute,
            modulePage: enDynamicRouteModulePage,
            ssoCallback: enDynamicRouteSsoCallback,
        },
        role: enRole,
        user: enUser,
        emailOutbox: enEmailOutbox,
        emailTemplate: enEmailTemplate,
        shop: enShop,
        store: enStore,
    },
    vi: {
        ...vi,
        permission: viPermission,
        dynamicRoute: {
            ...viDynamicRoute,
            modulePage: viDynamicRouteModulePage,
            ssoCallback: viDynamicRouteSsoCallback,
        },
        role: viRole,
        user: viUser,
        emailOutbox: viEmailOutbox,
        emailTemplate: viEmailTemplate,
        shop: viShop,
        store: viStore,
    },
    ja: {
        ...ja,
        permission: jaPermission,
        dynamicRoute: {
            ...jaDynamicRoute,
            modulePage: jaDynamicRouteModulePage,
            ssoCallback: jaDynamicRouteSsoCallback,
        },
        role: jaRole,
        user: jaUser,
        emailOutbox: jaEmailOutbox,
        emailTemplate: jaEmailTemplate,
        shop: jaShop,
        store: jaStore,
    },
}

export type LocaleKey = keyof typeof locales
export type TranslationKeys = typeof locales.en

export const availableLocales: Array<{ code: LocaleKey; name: string; flag: string }> = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
]
