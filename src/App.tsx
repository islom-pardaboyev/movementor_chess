import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { lazy, Suspense, useEffect } from 'react'
import { Loader } from './components/Loader.tsx'
import { FeedbackProvider } from './features/feedback/FeedbackProvider.tsx'
import { MessagesProvider } from './features/messages/MessagesProvider.tsx'
import { LoginNotice } from './features/login-notice/LoginNotice.tsx'
import { RequireUser } from './features/guard/RequireUser.tsx'
import { LangProvider } from './i18n/index.tsx'
import { LangUrl } from './i18n/LangUrl.tsx'
import { AuthProvider } from './lib/auth-context.tsx'
import { ErrorBoundary } from './features/site/ErrorBoundary.tsx'
import { OfflineNotice } from './features/site/OfflineNotice.tsx'
import { SiteGate } from './features/site/SiteGate.tsx'
import { StreakProvider } from './features/streak/StreakProvider.tsx'
import { wrappedShown } from './features/wrapped/config.ts'
import { KeyboardShortcuts } from './features/keyboard/KeyboardShortcuts.tsx'

const Home = lazy(() => import('./pages/Home.tsx').then((m) => ({ default: m.Home })))
const Games = lazy(() => import('./pages/games/Games.tsx').then((m) => ({ default: m.Games })))
const AuthPage = lazy(() => import('./pages/AuthPage.tsx').then((m) => ({ default: m.AuthPage })))
const NotFound = lazy(() => import('./pages/NotFound.tsx').then((m) => ({ default: m.NotFound })))
const Review = lazy(() => import('./pages/review/Review.tsx').then((m) => ({ default: m.Review })))
const Account = lazy(() => import('./pages/account/Account.tsx').then((m) => ({ default: m.Account })))
const Admin = lazy(() => import('./pages/admin/Admin.tsx').then((m) => ({ default: m.Admin })))
const Train = lazy(() => import('./pages/train/Train.tsx').then((m) => ({ default: m.Train })))
const Hub = lazy(() => import('./pages/drills/Hub.tsx').then((m) => ({ default: m.Hub })))
const DrillList = lazy(() => import('./pages/drills/DrillList.tsx').then((m) => ({ default: m.DrillList })))
const DrillPlay = lazy(() => import('./pages/drills/DrillPlay.tsx').then((m) => ({ default: m.DrillPlay })))
const AnalysisBoard = lazy(() => import('./pages/drills/AnalysisBoard.tsx').then((m) => ({ default: m.AnalysisBoard })))
const Custom = lazy(() => import('./pages/drills/Custom.tsx').then((m) => ({ default: m.Custom })))
const Messages = lazy(() => import('./pages/messages/Messages.tsx').then((m) => ({ default: m.Messages })))
const LegalPage = lazy(() => import('./features/legal/LegalPage.tsx').then((m) => ({ default: m.LegalPage })))
const Wrapped = lazy(() => import('./pages/wrapped/Wrapped.tsx').then((m) => ({ default: m.Wrapped })))
const Setup = lazy(() => import('./pages/setup/Setup.tsx').then((m) => ({ default: m.Setup })))

const pageKey = (pathname: string) => ['/admin', '/account'].find((p) => pathname.startsWith(p)) ?? pathname

function ScrollTop() {
  const { pathname } = useLocation()
  const key = pageKey(pathname)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [key])
  return null
}

function OldPractice() {
  const { pathname, search, hash } = useLocation()
  return <Navigate to={pathname.replace('/practice', '/train') + search + hash} replace />
}

function Pages() {
  const { pathname } = useLocation()
  return (
    <Suspense key={pageKey(pathname)} fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/en" element={<Home />} />
        <Route path="/ru" element={<Home />} />
        <Route path="/practice/*" element={<OldPractice />} />
        <Route
          path="/games"
          element={
            <RequireUser>
              <Games />
            </RequireUser>
          }
        />
        <Route
          path="/train"
          element={
            <RequireUser>
              <Hub />
            </RequireUser>
          }
        />
        <Route
          path="/train/mistakes"
          element={
            <RequireUser>
              <Train />
            </RequireUser>
          }
        />
        <Route
          path="/train/drills"
          element={
            <RequireUser>
              <DrillList />
            </RequireUser>
          }
        />
        <Route
          path="/train/drills/:id"
          element={
            <RequireUser>
              <DrillPlay />
            </RequireUser>
          }
        />
        <Route
          path="/train/board"
          element={
            <RequireUser>
              <AnalysisBoard />
            </RequireUser>
          }
        />
        <Route
          path="/train/custom"
          element={
            <RequireUser>
              <Custom />
            </RequireUser>
          }
        />
        <Route
          path="/review/:id"
          element={
            <RequireUser>
              <Review />
            </RequireUser>
          }
        />
        <Route
          path="/review/:id/setup"
          element={
            <RequireUser>
              <Setup />
            </RequireUser>
          }
        />
        <Route
          path="/messages"
          element={
            <RequireUser>
              <Messages />
            </RequireUser>
          }
        />
        <Route
          path="/wrapped"
          element={
            wrappedShown() ? (
              <RequireUser>
                <Wrapped />
              </RequireUser>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/cookies" element={<LegalPage kind="cookies" />} />
        <Route path="/account/:tab?" element={<Account />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}

export function App() {
  return (
    <LangProvider>
      <OfflineNotice />
      <ErrorBoundary>
        <AuthProvider>
          <StreakProvider>
            <BrowserRouter>
              <MessagesProvider>
                <FeedbackProvider>
                  <ScrollTop />
                  <LoginNotice />
                  <LangUrl />
                  <KeyboardShortcuts />
                  <SiteGate>
                    <Pages />
                  </SiteGate>
                </FeedbackProvider>
              </MessagesProvider>
            </BrowserRouter>
          </StreakProvider>
        </AuthProvider>
      </ErrorBoundary>
    </LangProvider>
  )
}
