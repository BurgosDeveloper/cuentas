import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';
import { AmbientBackdrop } from '../../components/AmbientBackdrop';
import { GlassCard } from '../../components/GlassCard';
import { ProjectsOverviewChart } from '../../components/AnalyticsCharts';
import {
  MotionView,
  ClayButton,
  ScalePressable,
  AnimatedProgressBar,
  BouncyCheck,
} from '../../components/AnimatedWidgets';
import { NewProjectModal } from './NewProjectModal';
import { NewProjectItemModal } from './NewProjectItemModal';
import { CreatorCodeModal } from '../../components/CreatorCodeModal';
import { useFinancial } from '../../context/FinancialContext';

export const ProjectsScreen: React.FC = () => {
  const {
    projects,
    isLoading,
    refreshAll,
    updateProjectItem,
    deleteProject,
    deleteProjectItem,
  } = useFinancial();
  const [projectModalVisible, setProjectModalVisible] = useState(false);
  const [itemModalVisible, setItemModalVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState<{ id: string; name: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'project' | 'item';
    id: string;
    title: string;
  } | null>(null);

  const handleOpenAddItem = (project: { id: string; name: string }) => {
    setSelectedProject(project);
    setItemModalVisible(true);
  };

  const handleToggleItemActive = async (itemId: string, currentActive: boolean) => {
    await updateProjectItem(itemId, { isActive: !currentActive });
  };

  const handleToggleItemCompleted = async (itemId: string, currentCompleted: boolean) => {
    await updateProjectItem(itemId, { isCompleted: !currentCompleted });
  };

  return (
    <View style={styles.container}>
      <AmbientBackdrop variant="projects" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshAll}
            tintColor={Colors.accentGold}
          />
        }
      >
        <MotionView staggerIndex={0} from={{ opacity: 0, translateY: -12 }}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>PROYECTOS & BIENES</Text>
            <Text style={styles.headerSubtitle}>Gastos Específicos & Presupuestos</Text>
          </View>
        </MotionView>

        {projects.length > 0 && (
          <MotionView staggerIndex={1}>
            <GlassCard useBlur>
              <ProjectsOverviewChart projects={projects} />
            </GlassCard>
          </MotionView>
        )}

        {/* Botón 3D Claymorphic: Nuevo Proyecto */}
        <MotionView staggerIndex={2} style={{ marginVertical: 10 }}>
          <ClayButton
            title="+ Crear Nuevo Proyecto"
            icon="add-circle"
            variant="gold"
            shimmer
            onPress={() => setProjectModalVisible(true)}
          />
        </MotionView>

        <MotionView staggerIndex={3}>
          {projects.length === 0 ? (
            <GlassCard>
              <View style={styles.emptyContainer}>
                <Ionicons name="briefcase-outline" size={44} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No tienes proyectos creados</Text>
                <Text style={styles.emptyDesc}>
                  Crea proyectos para agrupar compras planificadas como 'Gastos de la moto' o proyectos con ingresos recurrentes.
                </Text>
              </View>
            </GlassCard>
          ) : (
            projects.map((proj) => {
              const items = Array.isArray(proj.items) ? proj.items : [];
              const completedCount = items.filter((i: any) => i.isCompleted).length;
              const pct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

              return (
                <GlassCard key={proj.id} style={styles.card}>
                  <View style={styles.projHeader}>
                    <View style={styles.projTitleWrapper}>
                      <View style={styles.projIconMedallion}>
                        <Ionicons name="cube-outline" size={18} color={Colors.accentGold} />
                      </View>
                      <Text style={styles.projName} numberOfLines={1}>
                        {proj.name}
                      </Text>
                    </View>
                    <View style={styles.headerRightActions}>
                      <ScalePressable
                        style={styles.addItemBtn}
                        onPress={() => handleOpenAddItem({ id: proj.id, name: proj.name })}
                        scaleTo={0.92}
                        haptic
                      >
                        <Ionicons name="add" size={15} color={Colors.accentGold} />
                        <Text style={styles.addItemBtnText}>Ítem</Text>
                      </ScalePressable>
                      <ScalePressable
                        style={styles.deleteProjBtn}
                        onPress={() =>
                          setDeleteTarget({ type: 'project', id: proj.id, title: proj.name })
                        }
                        scaleTo={0.9}
                        haptic
                      >
                        <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                      </ScalePressable>
                    </View>
                  </View>

                  {proj.description ? (
                    <Text style={styles.projDesc}>{proj.description}</Text>
                  ) : null}

                  {/* Progreso animado por proyecto */}
                  <View style={styles.projProgressWell}>
                    <View style={styles.projProgressTop}>
                      <Text style={styles.projProgressLabel}>
                        Progreso de Metas ({completedCount}/{items.length})
                      </Text>
                      <Text style={styles.projProgressPct}>{pct}%</Text>
                    </View>
                    <AnimatedProgressBar progress={pct} color={Colors.accentGold} height={6} />
                  </View>

                  {/* Pozos Claymorphic de Métricas */}
                  <View style={styles.projMetricsRow}>
                    <View style={styles.projMetricWell}>
                      <Text style={styles.projMetricLabel}>Gasto Activo</Text>
                      <Text style={[styles.projMetricValue, { color: Colors.danger }]}>
                        ${(proj.activeTotal || 0).toFixed(2)}
                      </Text>
                    </View>

                    <View style={styles.projMetricWell}>
                      <Text style={styles.projMetricLabel}>Presupuesto / Recordatorio</Text>
                      <Text style={[styles.projMetricValue, { color: Colors.accentGold }]}>
                        ${(proj.budgetPendingTotal || 0).toFixed(2)}
                      </Text>
                    </View>
                  </View>

                  {/* Lista de Ítems */}
                  <View style={styles.itemsList}>
                    {items.length > 0 ? (
                      items.map((item: any) => (
                        <View key={item.id} style={styles.itemRow}>
                          <TouchableOpacity
                            style={styles.itemActiveToggle}
                            onPress={() => handleToggleItemCompleted(item.id, !!item.isCompleted)}
                          >
                            <BouncyCheck
                              checked={!!item.isCompleted}
                              size={21}
                              activeColor={Colors.success}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.itemActiveToggle}
                            onPress={() => handleToggleItemActive(item.id, item.isActive)}
                          >
                            <Ionicons
                              name={item.isActive ? 'flash' : 'bookmark-outline'}
                              size={16}
                              color={item.isActive ? Colors.danger : Colors.textMuted}
                            />
                          </TouchableOpacity>

                          <View style={styles.itemTextWrapper}>
                            <Text
                              style={[
                                styles.itemTitle,
                                item.isCompleted && {
                                  textDecorationLine: 'line-through',
                                  color: Colors.textSecondary,
                                },
                              ]}
                            >
                              {item.title}
                            </Text>
                            <Text style={styles.itemBadge}>
                              {item.isCompleted
                                ? 'Completado / Comprado'
                                : item.isActive
                                ? 'Activo (En cuentas)'
                                : 'Recordatorio / Presupuesto'}
                            </Text>
                          </View>

                          <Text style={styles.itemAmount}>${item.amount.toFixed(2)}</Text>

                          <ScalePressable
                            style={styles.deleteItemBtn}
                            onPress={() =>
                              setDeleteTarget({ type: 'item', id: item.id, title: item.title })
                            }
                            scaleTo={0.86}
                            haptic
                          >
                            <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                          </ScalePressable>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.noItemsText}>Sin ítems agregados aún.</Text>
                    )}
                  </View>
                </GlassCard>
              );
            })
          )}
        </MotionView>
      </ScrollView>

      <NewProjectModal
        visible={projectModalVisible}
        onClose={() => setProjectModalVisible(false)}
      />

      {selectedProject && (
        <NewProjectItemModal
          visible={itemModalVisible}
          projectId={selectedProject.id}
          projectName={selectedProject.name}
          onClose={() => {
            setItemModalVisible(false);
            setSelectedProject(null);
          }}
        />
      )}

      <CreatorCodeModal
        visible={!!deleteTarget}
        title={deleteTarget?.type === 'project' ? 'Eliminar Proyecto' : 'Eliminar Ítem'}
        subtitle={
          deleteTarget
            ? `¿Confirmas eliminar "${deleteTarget.title}"? Quedará registrado en la Bitácora de Auditoría BD.`
            : ''
        }
        actionLabel="Confirmar Eliminación"
        isDestructive
        onClose={() => setDeleteTarget(null)}
        onConfirm={async (masterCode, reason) => {
          if (!deleteTarget) return;
          if (deleteTarget.type === 'project') {
            await deleteProject(deleteTarget.id, masterCode, reason);
          } else {
            await deleteProjectItem(deleteTarget.id, masterCode, reason);
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 110,
  },
  header: {
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.accentGold,
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyDesc: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    marginVertical: 8,
    padding: 16,
  },
  projHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  projIconMedallion: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 215, 0, 0.14)',
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  projName: {
    fontSize: 16.5,
    fontWeight: '800',
    color: Colors.textPrimary,
    flex: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.clayGoldTop,
    borderBottomWidth: 1.2,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
  addItemBtnText: {
    color: Colors.accentGold,
    fontSize: 11,
    fontWeight: '800',
  },
  deleteProjBtn: {
    padding: 7,
    backgroundColor: 'rgba(255, 82, 82, 0.12)',
    borderRadius: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 82, 82, 0.35)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.45)',
  },
  projDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  projProgressWell: {
    marginTop: 10,
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    borderRadius: 12,
    padding: 9,
    gap: 5,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  projProgressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projProgressLabel: {
    fontSize: 10.5,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  projProgressPct: {
    fontSize: 11,
    color: Colors.accentGold,
    fontWeight: '900',
  },
  projMetricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 10,
  },
  projMetricWell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(4, 7, 15, 0.56)',
    borderRadius: 12,
    padding: 9,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  projMetricLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  projMetricValue: {
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  itemsList: {
    marginTop: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  itemActiveToggle: {
    padding: 5,
    marginRight: 5,
  },
  itemTextWrapper: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  itemBadge: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  itemAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginRight: 8,
  },
  deleteItemBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
  },
  noItemsText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
    paddingVertical: 8,
  },
});
