import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { setLocale } from '@i18n/index.js';
import { CustomSelect } from '@components/CustomSelect.jsx';
import { ErrorBoundary } from '@components/ErrorBoundary.jsx';
import { ConfirmModal, Modal } from '@components/Modal.jsx';
import { NotificationContainer } from '@components/NotificationContainer.jsx';
import {
  NotificationProvider,
  useNotificationContext,
} from '@context/NotificationContext.jsx';

describe('shared components in French', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('CustomSelect', () => {
    setLocale('fr');
    render(
      <CustomSelect options={[]} value="" onChange={() => {}} filterable />
    );
    expect(screen.getByText('-- Choisir --')).toBeTruthy();
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByLabelText('Filtrer')).toBeTruthy();
    expect(screen.getByText('Aucun résultat')).toBeTruthy();
  });

  it('ErrorBoundary', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Boom() {
      throw new Error('boom');
    }
    setLocale('fr');
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText('Une erreur est survenue')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Recharger l’application' })
    ).toBeTruthy();
    // The raw error stays English, so a screen reader must not read it as French
    expect(screen.getByText('Error: boom').lang).toBe('en');
  });

  it('Modal and ConfirmModal', () => {
    setLocale('fr');
    render(
      <>
        <Modal isOpen onClose={() => {}}>
          x
        </Modal>
        <ConfirmModal
          isOpen
          onConfirm={() => {}}
          onCancel={() => {}}
          message="?"
        />
      </>
    );
    expect(
      screen.getByRole('button', { name: 'Fermer la fenêtre' })
    ).toBeTruthy();
    expect(screen.getByText('Confirmer')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeTruthy();
  });

  it('NotificationContainer', () => {
    function Notify() {
      const ctx = useNotificationContext();
      return <button onClick={() => ctx?.showInfo('x')}>notify</button>;
    }
    setLocale('fr');
    render(
      <NotificationProvider>
        <Notify />
        <NotificationContainer />
      </NotificationProvider>
    );
    fireEvent.click(screen.getByText('notify'));
    expect(
      screen.getByRole('button', { name: 'Fermer la notification' })
    ).toBeTruthy();
  });
});
