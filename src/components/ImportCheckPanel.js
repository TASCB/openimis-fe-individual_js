import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Grid, IconButton, Paper, Tooltip,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import ListIcon from '@material-ui/icons/List';
import VisibilityIcon from '@material-ui/icons/Visibility';
import {
  PublishedComponent, Searcher, Table, historyPush, useHistory, useModulesManager, useTranslations,
} from '@openimis/fe-core';
import { fetchImportCheckRecords, fetchImportChecks } from '../actions';
import {
  DEFAULT_PAGE_SIZE, INDIVIDUAL_MODULE_NAME, ROWS_PER_PAGE_OPTIONS,
} from '../constants';
import { searcherTableRules } from '../util/searcher-table';
import { LOC_LEVELS, locationAtLevel } from '../util/searcher-utils';

const ROUTES = {
  HOUSEHOLD: 'individual.route.group',
  MEMBER: 'individual.route.individual',
  RM4_HOUSEHOLD: 'legacy_individual.route.rm4_group',
};

const useStyles = makeStyles((theme) => ({
  paper: theme.paper.paper,
  filter: { padding: theme.spacing(1) },
  records: searcherTableRules(1),
}));

function ImportCheckPanel() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const history = useHistory();
  const modulesManager = useModulesManager();
  const { formatMessage, formatMessageWithValues } = useTranslations(INDIVIDUAL_MODULE_NAME, modulesManager);
  const {
    importChecks, fetchingImportChecks, errorImportChecks,
    importCheckRecords, importCheckRecordsPageInfo, importCheckRecordsTotalCount,
    fetchingImportCheckRecords, fetchedImportCheckRecords, errorImportCheckRecords,
  } = useSelector((state) => state.individual);
  const [filters, setFilters] = useState({});
  const [check, setCheck] = useState(null);

  const area = Object.values(filters).map(({ filter }) => filter).filter(Boolean);
  const areaKey = area.join();
  const isRm4 = !!check?.startsWith('RM4_');
  const isHeadCheck = check === 'RM4_NO_ACTIVE_HEAD';

  useEffect(() => { dispatch(fetchImportChecks(area)); }, [areaKey]);

  const onChangeFilters = (changes) => setFilters((current) => {
    const next = { ...current };
    changes.forEach(({ id, value, filter }) => {
      if (value === null || value === undefined) delete next[id];
      else next[id] = { value, filter };
    });
    return next;
  });

  const openRecord = (record) => record.openId
    && historyPush(modulesManager, history, ROUTES[record.openType], [record.openId]);

  const action = (label, Icon, onClick) => (
    <Tooltip title={formatMessage(label)}>
      <IconButton aria-label={formatMessage(label)} onClick={onClick}><Icon /></IconButton>
    </Tooltip>
  );

  const headers = () => [
    'importCheck.code',
    'importCheck.name',
    ...(isRm4 ? ['importCheck.reason'] : []),
    ...(isHeadCheck ? ['importCheck.newHead'] : []),
    ...Array.from({ length: LOC_LEVELS }, (_, i) => `location.locationType.${i}`),
    '',
  ];

  const itemFormatters = () => [
    (record) => record.code,
    (record) => record.name,
    ...(isRm4 ? [(record) => record.reason && formatMessage(`importCheck.reason.${record.reason}`)] : []),
    ...(isHeadCheck ? [(record) => record.newHead || formatMessage('importCheck.newHead.none')] : []),
    ...Array.from(
      { length: LOC_LEVELS },
      (_, i) => (record) => locationAtLevel(record.location, LOC_LEVELS - i - 1),
    ),
    (record) => record.openId && action('importCheck.open', VisibilityIcon, () => openRecord(record)),
  ];

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Paper className={classes.paper}>
          <div className={classes.filter}>
            <PublishedComponent
              pubRef="location.DetailedLocationFilter"
              withNull
              filters={filters}
              onChangeFilters={onChangeFilters}
              anchor="parentLocation"
            />
          </div>
          <Table
            module={INDIVIDUAL_MODULE_NAME}
            header={formatMessage('importCheck.title')}
            headers={['importCheck.check', 'importCheck.records', '']}
            itemFormatters={[
              ({ code }) => formatMessage(`importCheck.check.${code}`),
              ({ count }) => count,
              ({ code, count }) => count > 0 && action('importCheck.show', ListIcon, () => setCheck(code)),
            ]}
            items={importChecks}
            itemIdentifier={({ code }) => code}
            rowHighlighted={({ code }) => code === check}
            onDoubleClick={({ code, count }) => count > 0 && setCheck(code)}
            fetching={fetchingImportChecks}
            error={errorImportChecks}
          />
        </Paper>
      </Grid>
      {check && (
        <Grid item xs={12} className={classes.records}>
          <Searcher
            key={`${check}|${areaKey}`}
            module={INDIVIDUAL_MODULE_NAME}
            fetch={(params) => dispatch(fetchImportCheckRecords(check, [...area, ...params]))}
            items={importCheckRecords}
            itemsPageInfo={{ ...importCheckRecordsPageInfo, totalCount: importCheckRecordsTotalCount }}
            fetchingItems={fetchingImportCheckRecords}
            fetchedItems={fetchedImportCheckRecords}
            errorItems={errorImportCheckRecords}
            tableTitle={formatMessageWithValues('importCheck.found', {
              check: formatMessage(`importCheck.check.${check}`), count: importCheckRecordsTotalCount,
            })}
            headers={headers}
            itemFormatters={itemFormatters}
            rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
            defaultPageSize={DEFAULT_PAGE_SIZE}
            rowIdentifier={(record) => record.id}
            onDoubleClick={openRecord}
          />
        </Grid>
      )}
    </Grid>
  );
}

export default ImportCheckPanel;
