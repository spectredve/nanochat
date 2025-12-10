/**
 * Network Parameter Optimizer - Autonomous RAN Optimization
 *
 * Implements intelligent network parameter optimization with local
 * and network-wide scope determination using GNN-enhanced analysis
 * and SONA-based continuous learning.
 */

import { DECISION_SCOPE } from '../cognitive/decision-engine.js';

/**
 * RAN Parameter Categories
 */
export const PARAMETER_CATEGORIES = {
  HANDOVER: 'handover',
  POWER: 'power',
  LOAD_BALANCING: 'load_balancing',
  ANTENNA: 'antenna',
  SCHEDULING: 'scheduling',
  INTERFERENCE: 'interference',
  CAPACITY: 'capacity'
};

/**
 * Optimization Strategies
 */
export const OPTIMIZATION_STRATEGIES = {
  CONSERVATIVE: 'conservative',      // Small incremental changes
  MODERATE: 'moderate',              // Balanced approach
  AGGRESSIVE: 'aggressive',          // Larger changes for faster results
  MACHINE_LEARNING: 'ml_driven',     // AI-driven optimization
  RULE_BASED: 'rule_based'           // Follow predefined rules
};

/**
 * Parameter Definition with constraints and optimization metadata
 */
class ParameterDefinition {
  constructor(config) {
    this.name = config.name;
    this.category = config.category;
    this.unit = config.unit || '';
    this.min = config.min;
    this.max = config.max;
    this.default = config.default;
    this.stepSize = config.stepSize || 1;
    this.impactRadius = config.impactRadius || DECISION_SCOPE.CELL;
    this.dependencies = config.dependencies || [];
    this.kpiImpact = config.kpiImpact || {};
    this.riskLevel = config.riskLevel || 'low';
  }
}

/**
 * RAN Parameter Repository - Ericsson specific parameters
 */
const RAN_PARAMETERS = {
  // Handover Parameters
  a3Offset: new ParameterDefinition({
    name: 'a3Offset',
    category: PARAMETER_CATEGORIES.HANDOVER,
    unit: 'dB',
    min: -24,
    max: 24,
    default: 3,
    stepSize: 0.5,
    impactRadius: DECISION_SCOPE.CELL,
    kpiImpact: {
      handover_success_rate: 0.8,
      ping_pong_rate: -0.6,
      throughput: 0.3
    },
    riskLevel: 'low'
  }),

  hysteresis: new ParameterDefinition({
    name: 'hysteresis',
    category: PARAMETER_CATEGORIES.HANDOVER,
    unit: 'dB',
    min: 0,
    max: 15,
    default: 2,
    stepSize: 0.5,
    impactRadius: DECISION_SCOPE.CELL,
    kpiImpact: {
      handover_success_rate: 0.6,
      ping_pong_rate: -0.8,
      call_drop_rate: -0.4
    },
    riskLevel: 'low'
  }),

  timeToTrigger: new ParameterDefinition({
    name: 'timeToTrigger',
    category: PARAMETER_CATEGORIES.HANDOVER,
    unit: 'ms',
    min: 0,
    max: 5120,
    default: 320,
    stepSize: 40,
    impactRadius: DECISION_SCOPE.CELL,
    kpiImpact: {
      handover_success_rate: 0.5,
      ping_pong_rate: -0.7,
      mobility_success: 0.6
    },
    riskLevel: 'low'
  }),

  // Power Parameters
  referenceSignalPower: new ParameterDefinition({
    name: 'referenceSignalPower',
    category: PARAMETER_CATEGORIES.POWER,
    unit: 'dBm',
    min: -60,
    max: 50,
    default: 15,
    stepSize: 1,
    impactRadius: DECISION_SCOPE.SITE,
    kpiImpact: {
      coverage: 0.9,
      interference: -0.6,
      throughput: 0.4
    },
    riskLevel: 'medium'
  }),

  pMax: new ParameterDefinition({
    name: 'pMax',
    category: PARAMETER_CATEGORIES.POWER,
    unit: 'dBm',
    min: 0,
    max: 33,
    default: 23,
    stepSize: 1,
    impactRadius: DECISION_SCOPE.SITE,
    kpiImpact: {
      uplink_throughput: 0.7,
      battery_life: -0.3,
      interference: -0.4
    },
    riskLevel: 'medium'
  }),

  // Load Balancing Parameters
  cellIndividualOffset: new ParameterDefinition({
    name: 'cellIndividualOffset',
    category: PARAMETER_CATEGORIES.LOAD_BALANCING,
    unit: 'dB',
    min: -24,
    max: 24,
    default: 0,
    stepSize: 1,
    impactRadius: DECISION_SCOPE.CLUSTER,
    kpiImpact: {
      load_distribution: 0.9,
      handover_success_rate: -0.2,
      throughput: 0.5
    },
    riskLevel: 'medium'
  }),

  loadBalancingOffset: new ParameterDefinition({
    name: 'loadBalancingOffset',
    category: PARAMETER_CATEGORIES.LOAD_BALANCING,
    unit: 'dB',
    min: 0,
    max: 10,
    default: 0,
    stepSize: 1,
    impactRadius: DECISION_SCOPE.CLUSTER,
    kpiImpact: {
      load_distribution: 0.85,
      resource_utilization: 0.7,
      user_experience: 0.4
    },
    riskLevel: 'low'
  }),

  // Antenna Parameters
  antennaDowntilt: new ParameterDefinition({
    name: 'antennaDowntilt',
    category: PARAMETER_CATEGORIES.ANTENNA,
    unit: 'degrees',
    min: 0,
    max: 15,
    default: 6,
    stepSize: 1,
    impactRadius: DECISION_SCOPE.SITE,
    kpiImpact: {
      coverage: 0.8,
      interference: -0.7,
      handover_boundary: 0.5
    },
    riskLevel: 'high'
  }),

  // Scheduling Parameters
  schedulingWeight: new ParameterDefinition({
    name: 'schedulingWeight',
    category: PARAMETER_CATEGORIES.SCHEDULING,
    unit: '',
    min: 0,
    max: 100,
    default: 50,
    stepSize: 5,
    impactRadius: DECISION_SCOPE.CELL,
    kpiImpact: {
      fairness: 0.6,
      throughput: 0.5,
      latency: -0.3
    },
    riskLevel: 'low'
  })
};

/**
 * Optimization Recommendation
 */
class OptimizationRecommendation {
  constructor(config) {
    this.id = config.id || `opt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.parameter = config.parameter;
    this.currentValue = config.currentValue;
    this.recommendedValue = config.recommendedValue;
    this.change = config.recommendedValue - config.currentValue;
    this.changePercent = ((config.recommendedValue - config.currentValue) / config.currentValue) * 100;
    this.scope = config.scope;
    this.affectedEntities = config.affectedEntities || [];
    this.expectedImpact = config.expectedImpact || {};
    this.confidence = config.confidence || 0.5;
    this.riskAssessment = config.riskAssessment || {};
    this.rollbackPlan = config.rollbackPlan || null;
    this.timestamp = Date.now();
  }
}

/**
 * Network Optimizer - Main optimization engine
 */
export class NetworkOptimizer {
  constructor(config = {}) {
    this.config = {
      strategy: config.strategy || OPTIMIZATION_STRATEGIES.MODERATE,
      maxChangesPerRound: config.maxChangesPerRound || 5,
      stabilizationPeriod: config.stabilizationPeriod || 3600000, // 1 hour
      confidenceThreshold: config.confidenceThreshold || 0.7,
      autoApplyLocal: config.autoApplyLocal || false,
      requireApprovalNetworkWide: config.requireApprovalNetworkWide || true,
      ...config
    };

    this.parameters = RAN_PARAMETERS;
    this.optimizationHistory = [];
    this.activeOptimizations = new Map();
    this.learningModel = null;
  }

  /**
   * Analyze network state and generate optimization recommendations
   */
  async analyze(networkState) {
    const recommendations = [];

    // Analyze each cell/site in the network state
    for (const entity of networkState.entities || []) {
      const entityRecommendations = await this._analyzeEntity(entity, networkState);
      recommendations.push(...entityRecommendations);
    }

    // Aggregate and prioritize recommendations
    const aggregated = this._aggregateRecommendations(recommendations);

    // Determine scope for each recommendation
    const scoped = aggregated.map(rec => ({
      ...rec,
      scope: this._determineOptimizationScope(rec, networkState)
    }));

    // Risk assessment
    const assessed = scoped.map(rec => ({
      ...rec,
      riskAssessment: this._assessRisk(rec, networkState)
    }));

    return {
      recommendations: assessed,
      timestamp: Date.now(),
      networkState: this._summarizeNetworkState(networkState),
      strategy: this.config.strategy
    };
  }

  /**
   * Analyze single entity and generate recommendations
   */
  async _analyzeEntity(entity, networkState) {
    const recommendations = [];

    // Get current parameter values
    const currentParams = entity.parameters || {};

    // Analyze each parameter category
    for (const [paramName, paramDef] of Object.entries(this.parameters)) {
      const currentValue = currentParams[paramName];
      if (currentValue === undefined) continue;

      // Calculate optimal value based on KPIs
      const optimalValue = this._calculateOptimalValue(paramDef, entity, networkState);

      // Check if change is beneficial
      const benefit = this._calculateBenefit(paramDef, currentValue, optimalValue, entity);

      if (benefit.score > 0.1 && benefit.confidence > this.config.confidenceThreshold) {
        recommendations.push(new OptimizationRecommendation({
          parameter: paramName,
          currentValue: currentValue,
          recommendedValue: optimalValue,
          scope: paramDef.impactRadius,
          affectedEntities: [entity.id],
          expectedImpact: benefit.kpiImpact,
          confidence: benefit.confidence,
          entity: entity
        }));
      }
    }

    return recommendations;
  }

  /**
   * Calculate optimal parameter value based on KPIs and network state
   */
  _calculateOptimalValue(paramDef, entity, networkState) {
    const currentKpis = entity.kpis || {};
    let targetValue = paramDef.default;

    // Strategy-based adjustment
    const strategyMultiplier = {
      [OPTIMIZATION_STRATEGIES.CONSERVATIVE]: 0.5,
      [OPTIMIZATION_STRATEGIES.MODERATE]: 1.0,
      [OPTIMIZATION_STRATEGIES.AGGRESSIVE]: 1.5
    }[this.config.strategy] || 1.0;

    // KPI-driven optimization
    for (const [kpi, impact] of Object.entries(paramDef.kpiImpact)) {
      const kpiValue = currentKpis[kpi];
      if (kpiValue === undefined) continue;

      const kpiTarget = this._getKpiTarget(kpi);
      const kpiGap = kpiTarget - kpiValue;

      // Calculate adjustment direction and magnitude
      const adjustment = (kpiGap / 100) * impact * paramDef.stepSize * strategyMultiplier;
      targetValue += adjustment;
    }

    // Ensure within bounds
    targetValue = Math.max(paramDef.min, Math.min(paramDef.max, targetValue));

    // Round to step size
    targetValue = Math.round(targetValue / paramDef.stepSize) * paramDef.stepSize;

    return targetValue;
  }

  /**
   * Calculate benefit of parameter change
   */
  _calculateBenefit(paramDef, currentValue, proposedValue, entity) {
    const kpiImpact = {};
    let totalScore = 0;
    let totalWeight = 0;

    for (const [kpi, impact] of Object.entries(paramDef.kpiImpact)) {
      const currentKpi = entity.kpis?.[kpi] || 50;
      const kpiTarget = this._getKpiTarget(kpi);
      const gap = kpiTarget - currentKpi;

      // Estimate KPI improvement
      const changeRatio = (proposedValue - currentValue) / (paramDef.max - paramDef.min);
      const estimatedImprovement = changeRatio * impact * Math.abs(gap);

      kpiImpact[kpi] = {
        current: currentKpi,
        target: kpiTarget,
        estimatedChange: estimatedImprovement
      };

      // Weight by importance
      const weight = Math.abs(impact);
      totalScore += Math.abs(estimatedImprovement) * weight;
      totalWeight += weight;
    }

    return {
      score: totalWeight > 0 ? totalScore / totalWeight : 0,
      confidence: this._calculateConfidence(paramDef, entity),
      kpiImpact: kpiImpact
    };
  }

  /**
   * Aggregate similar recommendations across entities
   */
  _aggregateRecommendations(recommendations) {
    const grouped = new Map();

    for (const rec of recommendations) {
      const key = `${rec.parameter}_${rec.recommendedValue}`;

      if (grouped.has(key)) {
        const existing = grouped.get(key);
        existing.affectedEntities.push(...rec.affectedEntities);
        existing.confidence = (existing.confidence + rec.confidence) / 2;
      } else {
        grouped.set(key, { ...rec });
      }
    }

    return Array.from(grouped.values())
      .sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Determine optimization scope based on impact
   */
  _determineOptimizationScope(recommendation, networkState) {
    const paramDef = this.parameters[recommendation.parameter];
    const affectedCount = recommendation.affectedEntities.length;
    const totalEntities = networkState.entities?.length || 1;
    const affectedRatio = affectedCount / totalEntities;

    // Check parameter's default impact radius
    const baseScope = paramDef?.impactRadius || DECISION_SCOPE.CELL;

    // Upgrade scope based on affected entities
    if (affectedRatio >= 0.5) return DECISION_SCOPE.NETWORK;
    if (affectedRatio >= 0.3) return DECISION_SCOPE.REGION;
    if (affectedRatio >= 0.1) return DECISION_SCOPE.CLUSTER;
    if (affectedCount > 1) return DECISION_SCOPE.SITE;

    return baseScope;
  }

  /**
   * Assess risk of optimization
   */
  _assessRisk(recommendation, networkState) {
    const paramDef = this.parameters[recommendation.parameter];
    const risks = [];
    let totalRiskScore = 0;

    // Parameter inherent risk
    const riskLevels = { low: 0.2, medium: 0.5, high: 0.8 };
    totalRiskScore += riskLevels[paramDef?.riskLevel] || 0.3;

    // Scope risk
    const scopeRisk = {
      [DECISION_SCOPE.CELL]: 0.1,
      [DECISION_SCOPE.SITE]: 0.2,
      [DECISION_SCOPE.CLUSTER]: 0.4,
      [DECISION_SCOPE.REGION]: 0.6,
      [DECISION_SCOPE.NETWORK]: 0.9
    };
    totalRiskScore += scopeRisk[recommendation.scope] || 0.3;

    // Change magnitude risk
    const changeMagnitude = Math.abs(recommendation.changePercent);
    if (changeMagnitude > 50) {
      risks.push('Large change magnitude');
      totalRiskScore += 0.3;
    } else if (changeMagnitude > 20) {
      totalRiskScore += 0.1;
    }

    // Time of day risk (if applicable)
    const hour = new Date().getHours();
    if (hour >= 8 && hour <= 20) {
      risks.push('Peak hours');
      totalRiskScore += 0.1;
    }

    return {
      score: Math.min(1, totalRiskScore / 3),
      level: totalRiskScore < 0.3 ? 'low' : totalRiskScore < 0.6 ? 'medium' : 'high',
      factors: risks,
      requiresApproval: totalRiskScore > 0.5 || recommendation.scope !== DECISION_SCOPE.CELL
    };
  }

  /**
   * Apply optimization recommendation
   */
  async apply(recommendation, options = {}) {
    const { dryRun = false, force = false } = options;

    // Pre-flight checks
    if (!force && recommendation.riskAssessment?.requiresApproval) {
      throw new Error('Optimization requires approval. Use force=true to override.');
    }

    // Create rollback plan
    const rollbackPlan = {
      id: `rollback_${recommendation.id}`,
      parameter: recommendation.parameter,
      previousValue: recommendation.currentValue,
      entities: recommendation.affectedEntities,
      timestamp: Date.now()
    };

    if (dryRun) {
      return {
        status: 'dry_run',
        recommendation: recommendation,
        rollbackPlan: rollbackPlan,
        wouldApply: true
      };
    }

    // Store in active optimizations for tracking
    this.activeOptimizations.set(recommendation.id, {
      recommendation: recommendation,
      rollbackPlan: rollbackPlan,
      appliedAt: Date.now(),
      status: 'active'
    });

    // Record in history
    this.optimizationHistory.push({
      recommendation: recommendation,
      appliedAt: Date.now(),
      outcome: null
    });

    return {
      status: 'applied',
      recommendation: recommendation,
      rollbackPlan: rollbackPlan,
      message: `Applied ${recommendation.parameter} change from ${recommendation.currentValue} to ${recommendation.recommendedValue}`
    };
  }

  /**
   * Rollback an optimization
   */
  async rollback(optimizationId) {
    const active = this.activeOptimizations.get(optimizationId);
    if (!active) {
      throw new Error(`No active optimization found with id: ${optimizationId}`);
    }

    // Apply rollback
    active.status = 'rolled_back';
    active.rolledBackAt = Date.now();

    return {
      status: 'rolled_back',
      rollbackPlan: active.rollbackPlan,
      message: `Rolled back ${active.recommendation.parameter} to ${active.rollbackPlan.previousValue}`
    };
  }

  /**
   * Get KPI target value
   */
  _getKpiTarget(kpi) {
    const targets = {
      throughput: 90,
      latency: 20,
      handover_success_rate: 98,
      call_drop_rate: 0.5,
      coverage: 95,
      interference: 20,
      load_distribution: 80,
      resource_utilization: 70,
      user_experience: 85,
      ping_pong_rate: 2,
      mobility_success: 98,
      fairness: 80,
      uplink_throughput: 85,
      battery_life: 80,
      handover_boundary: 85
    };
    return targets[kpi] || 80;
  }

  /**
   * Calculate confidence score
   */
  _calculateConfidence(paramDef, entity) {
    let confidence = 0.5;

    // More data points increase confidence
    if (entity.kpis && Object.keys(entity.kpis).length > 5) {
      confidence += 0.2;
    }

    // Historical success with this parameter
    const historicalSuccess = this._getHistoricalSuccessRate(paramDef.name);
    confidence += historicalSuccess * 0.3;

    return Math.min(1, confidence);
  }

  /**
   * Get historical success rate for parameter optimization
   */
  _getHistoricalSuccessRate(parameterName) {
    const relevant = this.optimizationHistory.filter(
      h => h.recommendation.parameter === parameterName && h.outcome !== null
    );

    if (relevant.length === 0) return 0.5;

    const successful = relevant.filter(h => h.outcome?.success).length;
    return successful / relevant.length;
  }

  /**
   * Summarize network state
   */
  _summarizeNetworkState(networkState) {
    return {
      totalEntities: networkState.entities?.length || 0,
      avgKpis: this._calculateAverageKpis(networkState.entities),
      timestamp: Date.now()
    };
  }

  /**
   * Calculate average KPIs across entities
   */
  _calculateAverageKpis(entities) {
    if (!entities || entities.length === 0) return {};

    const kpiSums = {};
    const kpiCounts = {};

    for (const entity of entities) {
      for (const [kpi, value] of Object.entries(entity.kpis || {})) {
        kpiSums[kpi] = (kpiSums[kpi] || 0) + value;
        kpiCounts[kpi] = (kpiCounts[kpi] || 0) + 1;
      }
    }

    const averages = {};
    for (const kpi of Object.keys(kpiSums)) {
      averages[kpi] = kpiSums[kpi] / kpiCounts[kpi];
    }

    return averages;
  }

  /**
   * Get optimization statistics
   */
  getStats() {
    return {
      totalOptimizations: this.optimizationHistory.length,
      activeOptimizations: this.activeOptimizations.size,
      successRate: this._getHistoricalSuccessRate('*'),
      parameterStats: Object.keys(this.parameters).map(p => ({
        parameter: p,
        optimizations: this.optimizationHistory.filter(h => h.recommendation.parameter === p).length,
        successRate: this._getHistoricalSuccessRate(p)
      })),
      config: this.config
    };
  }
}

// Export default
export default NetworkOptimizer;
