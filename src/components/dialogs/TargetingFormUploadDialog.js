import React, { useState } from 'react';
import {
  Button, LinearProgress, MenuItem, TextField,
} from '@material-ui/core';
import Alert from '@material-ui/lab/Alert';
import {
  PublishedComponent, formatDateFromISO, useModulesManager, useTranslations,
} from '@openimis/fe-core';
import {
  FileDrop, ImportDialog, formatFileSize, toDisplayTime,
} from '@openimis/fe-tasaf_common';
import { useIntl } from 'react-intl';
import { uploadTargetingForm } from '../../actions';
import { INDIVIDUAL_MODULE_NAME, TARGETING_FORM_MAX_MB, TARGETING_FORM_TYPES } from '../../constants';
import { LOC_LEVELS, locationAtLevel } from '../../util/searcher-utils';

function TargetingFormUploadDialog({ startLocation, onClose }) {
  const intl = useIntl();
  const modulesManager = useModulesManager();
  const { formatMessage, formatMessageWithValues } = useTranslations(INDIVIDUAL_MODULE_NAME, modulesManager);
  const [formType, setFormType] = useState('');
  const [location, setLocation] = useState(startLocation ?? null);
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [existing, setExisting] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const maxMb = modulesManager.getConf('fe-individual', 'targetingFormMaxMb', TARGETING_FORM_MAX_MB);
  const tooLarge = !!file && file.size > maxMb * 1024 * 1024;
  const isVillage = !!locationAtLevel(location, LOC_LEVELS - 1);

  const change = (set) => (value) => {
    set(value);
    setExisting(null);
    setError(null);
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await uploadTargetingForm({
      village: location.uuid, formType, note, file, replaces: existing?.id ?? '',
    });
    setBusy(false);
    if (result.success) onClose(true);
    else if (result.existing) setExisting(result.existing);
    else setError(result.error || formatMessage('targetingForm.upload.failed'));
  };

  return (
    <ImportDialog
      title={formatMessage('targetingForm.upload')}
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
            disabled={busy || !formType || !isVillage || !file || tooLarge}
            onClick={submit}
          >
            {formatMessage(existing ? 'targetingForm.replace.button' : 'targetingForm.upload.button')}
          </Button>
        </>
      )}
    >
      <TextField
        select
        required
        label={formatMessage('targetingForm.type')}
        value={formType}
        disabled={busy}
        onChange={(e) => change(setFormType)(e.target.value)}
      >
        {TARGETING_FORM_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
      </TextField>
      <PublishedComponent
        pubRef="location.DetailedLocation"
        withNull
        split
        required
        readOnly={busy}
        filterLabels={false}
        value={location}
        onChange={change(setLocation)}
      />
      <TextField
        label={formatMessage('targetingForm.note')}
        value={note}
        disabled={busy}
        onChange={(e) => setNote(e.target.value)}
      />
      <FileDrop
        file={file}
        meta={tooLarge
          ? formatMessageWithValues('targetingForm.tooLarge', { size: formatFileSize(file.size), max: maxMb })
          : file && formatFileSize(file.size)}
        bad={tooLarge}
        dropText={formatMessage('targetingForm.drop')}
        browseText={formatMessage('targetingForm.browse')}
        removeLabel={formatMessage('targetingForm.removeFile')}
        accept=".pdf,application/pdf"
        onPick={(picked) => { setFile(picked); setError(null); }}
        onRemove={() => setFile(null)}
      />
      {existing && (
        <Alert severity="warning">
          {formatMessageWithValues('targetingForm.exists', {
            type: formType,
            user: existing.uploaded_by,
            date: formatDateFromISO(modulesManager, intl, toDisplayTime(existing.date_created)),
          })}
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {busy && <LinearProgress />}
    </ImportDialog>
  );
}

export default TargetingFormUploadDialog;
