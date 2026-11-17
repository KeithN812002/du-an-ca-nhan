import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
    BookOpen,
    Check,
    GraduationCap,
    LogIn,
    LogOut,
    Menu as MenuIcon,
    ReceiptText,
    ShoppingCart,
    User,
    X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { Menu, MenuItem, MenuPopover, MenuTrigger } from '@workspace/ui/components/Menu'
import { BsSearchField } from '@workspace/ui/components/Searchfield'
import { cn } from '@workspace/ui/lib/utils'
import { useLanguage } from '@/i18n'
import { getCartCount, useCartStore } from '../stores/useCartStore'
import { useStoreSession } from '../hooks/useStoreSession'
import { StoreContainer } from './StoreContainer'

const NAV_LINK_CLASS =
    'rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground'
const NAV_LINK_ACTIVE_CLASS = 'bg-muted text-foreground'

export function StoreHeader() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { isLoggedIn, login, logout } = useStoreSession()
    const { language, availableLocales, changeLanguage } = useLanguage()
    const cartCount = useCartStore(state => getCartCount(state.lines))
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    const closeMobileMenu = () => setIsMobileMenuOpen(false)

    const handleSearch = (keyword: string) => {
        const trimmed = keyword.trim()
        closeMobileMenu()
        void navigate({ to: '/store/cards', search: trimmed ? { keyword: trimmed } : {} })
    }

    const handleLogin = () => {
        closeMobileMenu()
        login()
    }

    const handleLogout = () => {
        closeMobileMenu()
        logout()
    }

    const navLinks = (
        <>
            <Link
                to="/store/cards"
                className={NAV_LINK_CLASS}
                activeProps={{ className: NAV_LINK_ACTIVE_CLASS }}
                onClick={closeMobileMenu}
            >
                {t('store.nav.cards')}
            </Link>
            <Link
                to="/store/courses"
                className={NAV_LINK_CLASS}
                activeProps={{ className: NAV_LINK_ACTIVE_CLASS }}
                onClick={closeMobileMenu}
            >
                {t('store.nav.courses')}
            </Link>
        </>
    )

    return (
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="h-1 bg-gradient-to-r from-red-500 via-amber-400 to-red-500" />
            <StoreContainer className="flex h-16 items-center gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label={t('store.header.toggleMenu')}
                    aria-expanded={isMobileMenuOpen}
                    onPress={() => setIsMobileMenuOpen(open => !open)}
                >
                    {isMobileMenuOpen ? <X /> : <MenuIcon />}
                </Button>

                <Link to="/store" className="flex items-center gap-2" onClick={closeMobileMenu}>
                    <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-red-500 text-white shadow-sm">
                        <GraduationCap className="size-5" />
                    </span>
                    <span className="text-lg font-extrabold tracking-tight">{t('store.brand')}</span>
                </Link>

                <nav className="ml-4 hidden items-center gap-1 md:flex">{navLinks}</nav>

                <div className="ml-auto hidden w-full max-w-xs md:block">
                    <BsSearchField
                        placeholder={t('store.header.searchPlaceholder')}
                        aria-label={t('store.header.searchPlaceholder')}
                        onSubmit={handleSearch}
                    />
                </div>

                <div className="ml-auto flex items-center gap-1 md:ml-0">
                    <MenuTrigger>
                        <Button variant="ghost" size="icon" aria-label={t('store.header.switchLanguage')}>
                            <span className="text-xs font-bold uppercase">{language}</span>
                        </Button>
                        <MenuPopover>
                            <Menu>
                                {availableLocales.map(locale => (
                                    <MenuItem key={locale.code} onAction={() => changeLanguage(locale.code)}>
                                        <span className="text-base">{locale.flag}</span>
                                        <span className="flex-1">{locale.name}</span>
                                        {language === locale.code && <Check className="size-4" />}
                                    </MenuItem>
                                ))}
                            </Menu>
                        </MenuPopover>
                    </MenuTrigger>

                    <Link
                        to="/store/cart"
                        aria-label={t('store.header.cart')}
                        className="relative inline-flex size-8 items-center justify-center rounded-sm text-foreground/80 transition-colors hover:bg-neutral-500/10"
                    >
                        <ShoppingCart className="size-[18px]" />
                        {cartCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-4 text-white">
                                {cartCount > 99 ? '99+' : cartCount}
                            </span>
                        )}
                    </Link>

                    {isLoggedIn ? (
                        <MenuTrigger>
                            <Button variant="outline" className="hidden md:inline-flex">
                                <User />
                                {t('store.header.account')}
                            </Button>
                            <MenuPopover>
                                <Menu>
                                    <MenuItem onAction={() => void navigate({ to: '/store/account/orders' })}>
                                        <ReceiptText className="size-4" />
                                        {t('store.header.myOrders')}
                                    </MenuItem>
                                    <MenuItem onAction={() => void navigate({ to: '/store/account/courses' })}>
                                        <BookOpen className="size-4" />
                                        {t('store.header.myCourses')}
                                    </MenuItem>
                                    <MenuItem onAction={logout}>
                                        <LogOut className="size-4" />
                                        {t('store.header.logout')}
                                    </MenuItem>
                                </Menu>
                            </MenuPopover>
                        </MenuTrigger>
                    ) : (
                        <Button className="hidden md:inline-flex" onPress={handleLogin}>
                            <LogIn />
                            {t('store.auth.login')}
                        </Button>
                    )}
                </div>
            </StoreContainer>

            <div className={cn('border-t md:hidden', !isMobileMenuOpen && 'hidden')}>
                <StoreContainer className="flex flex-col gap-3 py-3">
                    <BsSearchField
                        placeholder={t('store.header.searchPlaceholder')}
                        aria-label={t('store.header.searchPlaceholder')}
                        onSubmit={handleSearch}
                    />
                    <nav className="flex flex-col gap-1">
                        {navLinks}
                        {isLoggedIn && (
                            <>
                                <Link
                                    to="/store/account/orders"
                                    className={NAV_LINK_CLASS}
                                    activeProps={{ className: NAV_LINK_ACTIVE_CLASS }}
                                    onClick={closeMobileMenu}
                                >
                                    {t('store.header.myOrders')}
                                </Link>
                                <Link
                                    to="/store/account/courses"
                                    className={NAV_LINK_CLASS}
                                    activeProps={{ className: NAV_LINK_ACTIVE_CLASS }}
                                    onClick={closeMobileMenu}
                                >
                                    {t('store.header.myCourses')}
                                </Link>
                            </>
                        )}
                    </nav>
                    {isLoggedIn ? (
                        <Button variant="outline" onPress={handleLogout}>
                            <LogOut />
                            {t('store.header.logout')}
                        </Button>
                    ) : (
                        <Button onPress={handleLogin}>
                            <LogIn />
                            {t('store.auth.login')}
                        </Button>
                    )}
                </StoreContainer>
            </div>
        </header>
    )
}
