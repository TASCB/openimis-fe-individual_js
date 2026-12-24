import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { IconButton, Tooltip, Typography } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import CloudUploadIcon from '@material-ui/icons/CloudUpload';
import DeleteIcon from '@material-ui/icons/Delete';
import GetAppIcon from '@material-ui/icons/GetApp';
import VisibilityIcon from '@material-ui/icons/Visibility';
import {
  Searcher, formatDateFromISO, useModulesManager, useTranslations,
} from '@openimis/fe-core';
import { formatFileSize, toDisplayTime } from '@openimis/fe-tasaf_common';
import { fetchTargetingForms, targetingFormUrl } from '../actions';
import {
  DEFAULT_PAGE_SIZE, INDIVIDUAL_MODULE_NAME, RIGHT_TARGETING_FORM_UPLOAD, ROWS_PER_PAGE_OPTIONS,
} from '../constants';
import { searcherTableRules } from '../util/searcher-table';
import { LOC_LEVELS, locationAtLevel } from '../util/searcher-utils';
import TargetingFormFilter from './TargetingFormFilter';
import TargetingFormDeleteDialog from './dialogs/TargetingFormDeleteDialog';
import TargetingFormUploadDialog from './dialogs/TargetingFormUploadDialog';

const useStyles = makeStyles(() => ({
  table: {
    ...searcherTableRules(),
    '& table th:first-child, & table td:first-child': { width: 70 },
    '& table th:last-child, & table td:last-child': { width: 184, whiteSpace: 'nowrap' },
  },
  fileName: { wordBreak: 'break-word' },
}));

function TargetingFormSearcher({ rights }) {
  const classes = useStyles();
  const dispatch = useDispatch();
  const intl = useIntl();
  const modulesManager = useModulesManager();
  const { formatMessage, formatMessageWithValues } = useTranslations(INDIVIDUAL_MODULE_NAME, modulesManager);
  const {
    targetingForms, targetingFormsPageInfo, targetingFormsTotalCount,
    fetchingTargetingForms, fetchedTargetingForms, errorTargetingForms,
  } = useSelector((state) => state.individual);
  const lastParams = useRef([]);
  const [filterLocation, setFilterLocation] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [listKey, setListKey] = useState(0);

  const canUpload = rights.includes(RIGHT_TARGETING_FORM_UPLOAD);

  const fetch = (params) => {
    lastParams.current = params;
    dispatch(fetchTargetingForms(modulesManager, params));
  };

  const closeUpload = (changed) => {
    setUploading(false);
    if (changed) fetch(lastParams.current);
  };

  const closeDelete = (changed) => {
    setToDelete(null);
    if (!changed) return;
    if (targetingForms.length === 1) setListKey(listKey + 1);
    else fetch(lastParams.current);
  };

  const action = (label, Icon, { href, onClick }) => (
    <Tooltip title={formatMessage(label)}>
      <IconButton
        aria-label={formatMessage(label)}
        href={href}
        target={href && '_blank'}
        rel={href && 'noopener noreferrer'}
        onClick={onClick}
      >
        <Icon />
      </IconButton>
    </Tooltip>
  );

  const headers = () => [
    'targetingForm.type',
    ...Array.from({ length: LOC_LEVELS }, (_, i) => `location.locationType.${i}`),
    'targetingForm.file',
    'targetingForm.uploadedBy',
    'targetingForm.actions',
  ];

  const itemFormatters = () => [
    (form) => form.formType,
    ...Array.from({ length: LOC_LEVELS }, (_, i) => (form) => locationAtLevel(form.location, LOC_LEVELS - i - 1)),
    (form) => (
      <>
        <Typography variant="body2" className={classes.fileName} title={form.note || undefined}>
          {form.fileName}
        </Typography>
        <Typography variant="caption">{formatFileSize(form.size)}</Typography>
      </>
    ),
    (form) => (
      <>
        <Typography variant="body2">{form.uploadedBy}</Typography>
        <Typography variant="caption">
          {formatDateFromISO(modulesManager, intl, toDisplayTime(form.dateCreated))}
        </Typography>
      </>
    ),
    (form) => (
      <>
        {action('targetingForm.view', VisibilityIcon, { href: targetingFormUrl(form.uuid) })}
        {action('targetingForm.download', GetAppIcon, { href: `${targetingFormUrl(form.uuid)}?download=1` })}
        {form.canDelete && action('targetingForm.delete', DeleteIcon, { onClick: () => setToDelete(form) })}
      </>
    ),
  ];

  return (
    <div className={classes.table}>
      <Searcher
        key={listKey}
        cacheFiltersKey="targetingFormsFilterCache"
        module={INDIVIDUAL_MODULE_NAME}
        FilterPane={TargetingFormFilter}
        fetch={fetch}
        items={targetingForms}
        itemsPageInfo={{ ...targetingFormsPageInfo, totalCount: targetingFormsTotalCount }}
        fetchingItems={fetchingTargetingForms}
        fetchedItems={fetchedTargetingForms}
        errorItems={errorTargetingForms}
        tableTitle={formatMessageWithValues('targetingForm.found', { count: targetingFormsTotalCount })}
        headers={headers}
        itemFormatters={itemFormatters}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        defaultPageSize={DEFAULT_PAGE_SIZE}
        defaultOrderBy="-dateCreated"
        rowIdentifier={(form) => form.uuid}
        onFiltersApplied={(filters) => setFilterLocation(filters?.parentLocation?.value ?? null)}
        enableActionButtons
        searcherActionsPosition="header-right"
        searcherActions={[{
          label: formatMessage('targetingForm.upload'),
          icon: <CloudUploadIcon />,
          authorized: canUpload,
          onClick: () => setUploading(true),
        }]}
      />
      {uploading && <TargetingFormUploadDialog startLocation={filterLocation} onClose={closeUpload} />}
      {toDelete && <TargetingFormDeleteDialog form={toDelete} onClose={closeDelete} />}
    </div>
  );
}

export default TargetingFormSearcher;
