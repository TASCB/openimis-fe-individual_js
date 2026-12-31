import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Button, Divider, Grid, Paper, Typography,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import {
  formatDateTimeFromISO, ProgressOrError, SearcherPane, SelectInput, Table, useModulesManager, useTranslations,
} from '@openimis/fe-core';
import {
  downloadCsv, labelCsv, toDisplayTime, useLatestCallback,
} from '@openimis/fe-tasaf_common';

import { fetchRegistryReport } from '../../actions';
import { INDIVIDUAL_MODULE_NAME } from '../../constants';

const LEVELS = ['region', 'district', 'ward', 'village'];
const STATUSES = ['ACTIVE', 'SUSPENDED', 'GRADUATED', 'POTENTIAL'];
const ENROLLED = 'ENROLLED';
const TOTAL = '__total__';
const AGE_KEY = /^age_(\d+)_(\d+|plus)$/;
const CSV_ONLY = /^(female|male)_(age_.+)$/;

const useStyles = makeStyles((theme) => ({
  paper: theme.paper.paper,
  item: theme.paper.item,
  paperHeader: theme.paper.header,
  paperHeaderTitle: theme.paper.title,
  paperHeaderAction: {
    ...theme.paper.action, display: 'flex', justifyContent: 'flex-end', alignItems: 'center',
  },
  levelPicker: { minWidth: 160, marginRight: theme.spacing(2) },
  tableWrap: { overflowX: 'auto' },
  total: { fontWeight: 600 },
  areaButton: {
    padding: 0, minWidth: 0, textTransform: 'none', fontWeight: 500, textAlign: 'left',
  },
  note: { color: theme.palette.text.secondary, display: 'block', padding: theme.spacing(1, 2) },
}));

const below = (level) => LEVELS.slice(LEVELS.indexOf(level) + 1);

function RegistryAreaReport({ kind }) {
  const classes = useStyles();
  const dispatch = useDispatch();
  const modulesManager = useModulesManager();
  const { formatMessage, formatMessageWithValues } = useTranslations(INDIVIDUAL_MODULE_NAME, modulesManager);
  const t = (key) => formatMessage(`registryReport.${key}`);
  const [draft, setDraft] = useState(ENROLLED);
  const [status, setStatus] = useState(null);
  const [crumbs, setCrumbs] = useState([]);
  const [level, setLevel] = useState('region');
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  const place = crumbs[crumbs.length - 1];
  const variables = {
    kind, level, locationUuid: place?.uuid ?? null, status,
  };

  useEffect(() => {
    let live = true;
    setData(null);
    setError(null);
    dispatch(fetchRegistryReport(variables)).then((result) => {
      if (!live) return;
      if (result) setData(result);
      else setError(t('loadFailed'));
    });
    return () => { live = false; };
  }, [kind, level, place?.uuid, status, refresh]);

  const search = useLatestCallback(() => {
    setStatus(draft === ENROLLED ? null : draft);
    setRefresh((n) => n + 1);
  });
  const open = (row) => {
    setCrumbs([...crumbs, { uuid: row.uuid, name: row.area, level }]);
    setLevel(below(level)[0]);
  };
  const back = () => {
    const kept = crumbs.slice(0, -1);
    setCrumbs(kept);
    setLevel(kept.length ? below(kept[kept.length - 1].level)[0] : 'region');
  };
  const columnLabel = (key) => {
    const bySex = CSV_ONLY.exec(key);
    if (bySex) return `${t(`col.${bySex[1]}`)}, ${columnLabel(bySex[2])}`;
    const age = AGE_KEY.exec(key);
    if (!age) return t(`col.${key}`);
    return age[2] === 'plus'
      ? formatMessageWithValues('registryReport.agePlus', { from: age[1] })
      : formatMessageWithValues('registryReport.age', { from: age[1], to: age[2] });
  };
  const csvHeading = (key) => {
    if (key === level) return t(`level.${level}`);
    if (key === 'parent') return level === 'region' ? null : t(`parent.${level}`);
    return columnLabel(key);
  };
  const exportCsv = async () => {
    setExporting(true);
    setError(null);
    const result = await dispatch(fetchRegistryReport({ ...variables, export: true }));
    setExporting(false);
    if (result?.csv !== undefined) downloadCsv(labelCsv(result.csv, csvHeading), `registry-${kind}-${level}.csv`);
    else setError(t('exportFailed'));
  };

  const rows = data?.rows ?? [];
  const columns = (data?.columns ?? []).filter((key) => !CSV_ONLY.test(key));
  const isTotal = (row) => row.uuid === TOTAL;
  const showParent = level !== 'region';
  const areaCell = (row) => {
    if (isTotal(row)) return <span className={classes.total}>{t('total')}</span>;
    if (!row.uuid) return t('noArea');
    if (level === 'village') return row.area;
    return (
      <Button size="small" color="primary" className={classes.areaButton} onClick={() => open(row)}>
        {row.area}
      </Button>
    );
  };
  const figure = (key) => (row) => {
    const text = (row[key] ?? 0).toLocaleString();
    return isTotal(row) ? <span className={classes.total}>{text}</span> : text;
  };
  const levelChoices = below(place?.level).map((l) => ({ value: l, label: t(`level.${l}`) }));
  const statusChoices = [
    { value: ENROLLED, label: t('status.any') },
    ...STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) })),
  ];
  const heading = {
    report: t(`tab.${kind}`), level: t(`levels.${level}`), count: rows.length, name: place?.name,
  };

  return (
    <div>
      <SearcherPane
        module={INDIVIDUAL_MODULE_NAME}
        filterPane={(
          <Grid container>
            <Grid item xs={12} sm={6} md={3} className={classes.item}>
              <SelectInput
                module={INDIVIDUAL_MODULE_NAME}
                label="registryReport.status"
                options={statusChoices}
                value={draft}
                onChange={(value) => setDraft(value ?? ENROLLED)}
              />
            </Grid>
          </Grid>
        )}
        reset={() => { setDraft(ENROLLED); setStatus(null); }}
        refresh={search}
      />

      <Paper className={classes.paper}>
        <Grid container alignItems="center" className={classes.paperHeader}>
          <Grid item xs={6} className={classes.paperHeaderTitle}>
            {formatMessageWithValues(place ? 'registryReport.headingIn' : 'registryReport.heading', heading)}
          </Grid>
          <Grid item xs={6} className={classes.paperHeaderAction}>
            {levelChoices.length > 1 && (
              <div className={classes.levelPicker}>
                <SelectInput
                  module={INDIVIDUAL_MODULE_NAME}
                  label="registryReport.showBy"
                  options={levelChoices}
                  value={level}
                  onChange={(l) => l && setLevel(l)}
                />
              </div>
            )}
            {place && <Button onClick={back}>{t('back')}</Button>}
            <Button color="primary" onClick={exportCsv} disabled={exporting || !rows.length}>{t('export')}</Button>
          </Grid>
        </Grid>
        <Divider />
        {error && <Typography className={classes.note}>{error}</Typography>}
        <ProgressOrError progress={!data && !error} />
        {data && (
          <div className={classes.tableWrap}>
            <Table
              module={INDIVIDUAL_MODULE_NAME}
              headers={[
                t(`level.${level}`), ...(showParent ? [t(`parent.${level}`)] : []), ...columns.map(columnLabel),
              ]}
              aligns={['left', ...(showParent ? ['left'] : []), ...columns.map(() => 'right')]}
              itemFormatters={[
                areaCell, ...(showParent ? [(row) => (isTotal(row) ? '' : row.parent)] : []), ...columns.map(figure),
              ]}
              items={[...rows, { ...data.totals, uuid: TOTAL }]}
              withPagination={false}
            />
          </div>
        )}
        {data?.kept && (
          <Typography variant="caption" className={classes.note}>
            {formatMessageWithValues('registryReport.kept', {
              time: formatDateTimeFromISO(modulesManager, null, toDisplayTime(data.counted_at)),
            })}
          </Typography>
        )}
        {level !== 'village' && (
          <Typography variant="caption" className={classes.note}>
            {t(kind === 'members' ? 'hint.members' : 'hint')}
          </Typography>
        )}
      </Paper>
    </div>
  );
}

export default RegistryAreaReport;
