import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Button, TextField, Typography } from '@material-ui/core';
import Alert from '@material-ui/lab/Alert';
import { useModulesManager, useTranslations } from '@openimis/fe-core';
import { ImportDialog } from '@openimis/fe-tasaf_common';
import { deleteTargetingForm } from '../../actions';
import { INDIVIDUAL_MODULE_NAME } from '../../constants';

const MUTATION_SUCCESS = 2;

function TargetingFormDeleteDialog({ form, onClose }) {
  const dispatch = useDispatch();
  const { formatMessage, formatMessageWithValues } = useTranslations(INDIVIDUAL_MODULE_NAME, useModulesManager());
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const values = { type: form.formType, village: form.location?.name ?? '' };

  const submit = async () => {
    setBusy(true);
    setError(null);
    const log = await dispatch(deleteTargetingForm(
      form.uuid,
      reason.trim(),
      formatMessageWithValues('targetingForm.delete.mutation', values),
    ));
    setBusy(false);
    if (log?.status === MUTATION_SUCCESS) onClose(true);
    else setError(log?.error?.[0]?.detail || formatMessage('targetingForm.delete.failed'));
  };

  return (
    <ImportDialog
      title={formatMessage('targetingForm.delete.title')}
      onClose={() => onClose(false)}
      busy={busy}
      closeLabel={formatMessage('targetingForm.cancel')}
      actions={(
        <>
          <Button onClick={() => onClose(false)} disabled={busy}>{formatMessage('targetingForm.cancel')}</Button>
          <Button
            color="primary"
            variant="contained"
            disableElevation
            disabled={busy || !reason.trim()}
            onClick={submit}
          >
            {formatMessage('targetingForm.delete')}
          </Button>
        </>
      )}
    >
      <Typography variant="body2">
        {formatMessageWithValues('targetingForm.delete.text', { ...values, user: form.uploadedBy })}
      </Typography>
      <TextField
        required
        autoFocus
        label={formatMessage('targetingForm.delete.reason')}
        value={reason}
        disabled={busy}
        onChange={(e) => setReason(e.target.value)}
      />
      {error && <Alert severity="error">{error}</Alert>}
    </ImportDialog>
  );
}

export default TargetingFormDeleteDialog;
